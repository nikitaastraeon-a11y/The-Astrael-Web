import { useState } from "react";
import { motion } from "framer-motion";
import { GLYPH } from "./PlanetGlyph";
import { dignityOf, MEANING, SIGN_NAMES } from "@/lib/vedic";

/**
 * SkySnapshot — a geocentric, interactive "how the sky looked above your
 * birthplace" wheel. Hover (or tap) the zodiac belt, a planet, the Lagna or
 * Earth to read exactly what each piece is. The round sky then flattens into
 * the 2D house chart below.
 */

interface Planet {
  name: string; sign_id: number; degree_in_sign?: number; house: number; is_retrograde: boolean;
}
interface Props {
  planets: Planet[];
  ascendant: { sign_id: number; degree_in_sign?: number };
}

const SIGN_ABBR = ["", "Ar", "Ta", "Ge", "Cn", "Le", "Vi", "Li", "Sc", "Sg", "Cp", "Aq", "Pi"];
const ELEMENT = ["", "Fire", "Earth", "Air", "Water", "Fire", "Earth", "Air", "Water", "Fire", "Earth", "Air", "Water"];
const RULER = ["", "Mars", "Venus", "Mercury", "Moon", "Sun", "Mercury", "Venus", "Mars", "Jupiter", "Saturn", "Saturn", "Jupiter"];

const CX = 280, CY = 280, RZ = 250, RZin = 204, D2R = Math.PI / 180;
const lonOf = (sign_id: number, deg = 0) => (sign_id - 1) * 30 + deg;

type Info =
  | { type: "sign"; sign: number }
  | { type: "planet"; name: string }
  | { type: "lagna" }
  | { type: "earth" }
  | null;

const SkySnapshot = ({ planets, ascendant }: Props) => {
  const [info, setInfo] = useState<Info>(null);

  const ascLon = lonOf(ascendant.sign_id, ascendant.degree_in_sign ?? 0);
  const angOf = (lon: number) => (lon - ascLon) * D2R;
  const pt = (lon: number, r: number) => ({
    x: CX + r * Math.cos(angOf(lon)),
    y: CY - r * Math.sin(angOf(lon)),
  });
  const ascSign = ascendant.sign_id;
  const houseOfSign = (s: number) => ((s - ascSign + 12) % 12) + 1;

  const bySign: Record<number, Planet[]> = {};
  planets.forEach((p) => (bySign[p.sign_id] ||= []).push(p));
  const placed = planets.map((p) => {
    const group = bySign[p.sign_id];
    const i = group.indexOf(p);
    return { p, ...pt(lonOf(p.sign_id, p.degree_in_sign ?? 0), 166 - i * 24) };
  });

  const wedge = (s: number) => {
    const lon0 = (s - 1) * 30, lon1 = s * 30, N = 6, out: string[] = [];
    for (let k = 0; k <= N; k++) { const o = pt(lon0 + (lon1 - lon0) * k / N, RZ); out.push(`${o.x},${o.y}`); }
    for (let k = N; k >= 0; k--) { const ip = pt(lon0 + (lon1 - lon0) * k / N, RZin); out.push(`${ip.x},${ip.y}`); }
    return out.join(" ");
  };

  const selPlanet = info?.type === "planet" ? planets.find((p) => p.name === info.name) : null;

  return (
    <div className="w-full max-w-[460px] mx-auto">
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}>
        <svg viewBox="0 0 560 560" className="w-full" style={{ fontFamily: "var(--font-mono), monospace" }}>
          <defs>
            <radialGradient id="ascGlow" cx="0.5" cy="0.5" r="0.5">
              <stop offset="0%" stopColor="currentColor" stopOpacity="0.55" />
              <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* decorative slowly-revolving orbit rings */}
          <g className="text-muted-foreground">
            {[70, 108].map((r, i) => (
              <motion.circle key={r} cx={CX} cy={CY} r={r} fill="none" stroke="currentColor"
                strokeWidth={0.8} strokeDasharray="2 6" opacity={0.4}
                animate={{ rotate: i % 2 ? -360 : 360 }}
                transition={{ duration: 90 + i * 40, repeat: Infinity, ease: "linear" }}
                style={{ transformOrigin: `${CX}px ${CY}px` }} />
            ))}
          </g>

          {/* belt rings */}
          <circle cx={CX} cy={CY} r={RZ} fill="none" stroke="currentColor" className="text-muted-foreground/50" strokeWidth={1.2} />
          <circle cx={CX} cy={CY} r={RZin} fill="none" stroke="currentColor" className="text-muted-foreground/50" strokeWidth={1.2} />

          {/* zodiac sectors — hoverable */}
          {Array.from({ length: 12 }, (_, k) => k + 1).map((s) => {
            const b0 = pt((s - 1) * 30, RZin), b1 = pt((s - 1) * 30, RZ);
            const mid = pt((s - 1) * 30 + 15, (RZ + RZin) / 2);
            const hnum = houseOfSign(s);
            const isAsc = s === ascSign;
            const isSel = info?.type === "sign" && info.sign === s;
            return (
              <g key={s} style={{ cursor: "pointer" }}
                onMouseEnter={() => setInfo({ type: "sign", sign: s })}
                onClick={() => setInfo({ type: "sign", sign: s })}>
                <polygon points={wedge(s)} fill="currentColor"
                  className="text-foreground"
                  style={{ opacity: isSel ? 0.14 : isAsc ? 0.05 : 0, transition: "opacity 0.2s" }} />
                <line x1={b0.x} y1={b0.y} x2={b1.x} y2={b1.y} stroke="currentColor" className="text-muted-foreground/40" strokeWidth={0.8} />
                <text x={mid.x} y={mid.y - 6} textAnchor="middle" fontSize={isAsc ? 14 : 13}
                  className={isAsc ? "fill-foreground" : "fill-foreground/85"} fontWeight={isAsc ? 700 : 500}>
                  {SIGN_ABBR[s]}
                </text>
                <text x={mid.x} y={mid.y + 9} textAnchor="middle" fontSize={9}
                  className="fill-muted-foreground" style={{ letterSpacing: "0.06em" }}>H{hnum}</text>
              </g>
            );
          })}

          {/* horizon */}
          <line x1={CX - RZ - 18} y1={CY} x2={CX + RZ + 18} y2={CY}
            stroke="currentColor" className="text-foreground" strokeWidth={1} strokeDasharray="5 4" opacity={0.55} />
          <text x={CX + RZ + 22} y={CY + 4} className="fill-foreground" fontSize={10} fontWeight={600} style={{ letterSpacing: "0.12em" }}>E</text>
          <text x={CX - RZ - 22} y={CY + 4} textAnchor="end" className="fill-muted-foreground" fontSize={10} style={{ letterSpacing: "0.12em" }}>W</text>

          {/* Lagna marker — hoverable */}
          <g style={{ cursor: "pointer" }}
            onMouseEnter={() => setInfo({ type: "lagna" })}
            onClick={() => setInfo({ type: "lagna" })}>
            <circle cx={CX + RZin} cy={CY} r={42} fill="url(#ascGlow)" className="text-foreground" />
            <line x1={CX} y1={CY} x2={CX + RZ} y2={CY} stroke="currentColor" className="text-foreground" strokeWidth={1.4} opacity={0.75} />
            <text x={CX + RZ - 4} y={CY - 13} textAnchor="end" className="fill-foreground" fontSize={10}
              fontWeight={700} style={{ letterSpacing: "0.15em" }}>LAGNA ↑</text>
          </g>

          {/* planets — sweep in, hoverable */}
          {placed.map(({ p, x, y }, i) => {
            const dx = x - CX, dy = y - CY;
            const isSel = info?.type === "planet" && info.name === p.name;
            return (
              <g key={p.name} transform={`translate(${CX},${CY})`}>
                <motion.g
                  initial={{ rotate: 64, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }}
                  transition={{ delay: 0.55 + i * 0.11, duration: 1.15, ease: [0.22, 1, 0.36, 1] }}>
                  <g transform={`translate(${dx},${dy})`} style={{ cursor: "pointer" }}
                    onMouseEnter={() => setInfo({ type: "planet", name: p.name })}
                    onClick={() => setInfo({ type: "planet", name: p.name })}>
                    <circle r={14} className="fill-card" stroke="currentColor"
                      strokeWidth={isSel ? 1.6 : 1}
                      style={{ color: isSel ? "hsl(var(--foreground))" : "hsl(var(--muted-foreground))" }} />
                    <g transform="translate(-9,-9)" className={p.is_retrograde ? "text-muted-foreground" : "text-foreground"}>
                      <svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke="currentColor"
                        strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
                        {GLYPH[p.name]}
                      </svg>
                    </g>
                  </g>
                </motion.g>
              </g>
            );
          })}

          {/* Earth — hoverable */}
          <g style={{ cursor: "pointer" }}
            onMouseEnter={() => setInfo({ type: "earth" })}
            onClick={() => setInfo({ type: "earth" })}>
            <circle cx={CX} cy={CY} r={21} className="fill-card" stroke="currentColor"
              strokeWidth={1.4} style={{ color: "hsl(var(--foreground))" }} />
            <path d="M266 276 q6 -5 12 -2 q5 2 10 -1 M268 286 q7 4 14 0"
              fill="none" stroke="currentColor" className="text-foreground" strokeWidth={1} opacity={0.7} />
            <text x={CX} y={CY + 37} textAnchor="middle" fontSize={9}
              className="fill-muted-foreground" style={{ letterSpacing: "0.14em" }}>EARTH · YOU</text>
          </g>
        </svg>
      </motion.div>

      {/* Readable detail panel */}
      <div className="mt-2 min-h-[84px] border border-border bg-card px-5 py-4">
        <DetailPanel info={info} planet={selPlanet} ascendant={ascendant} houseOfSign={houseOfSign} />
      </div>
    </div>
  );
};

const DIG_TONE: Record<string, string> = {
  exalted: "text-foreground border-foreground",
  debilitated: "text-muted-foreground border-muted-foreground",
  own: "text-foreground border-foreground/60",
  neutral: "text-muted-foreground border-border",
};

const DetailPanel = ({ info, planet, ascendant, houseOfSign }: {
  info: Info; planet: any; ascendant: { sign_id: number; degree_in_sign?: number };
  houseOfSign: (s: number) => number;
}) => {
  if (!info) {
    return (
      <p className="font-mono text-[12.5px] tracking-[0.04em] text-muted-foreground text-center pt-3.5">
        Hover the zodiac belt, a planet, the Lagna or Earth to read it →
      </p>
    );
  }

  if (info.type === "sign") {
    const s = info.sign;
    return (
      <div>
        <div className="flex items-center justify-between mb-1">
          <span className="font-mono text-[10px] tracking-[0.18em] uppercase text-muted-foreground">Zodiac Sign</span>
          <span className="font-mono text-[12px] text-foreground border border-border px-2 py-0.5">House {houseOfSign(s)}</span>
        </div>
        <p className="font-display text-2xl text-foreground leading-tight">{SIGN_NAMES[s]}</p>
        <p className="font-body text-[13px] text-muted-foreground mt-1">
          {ELEMENT[s]} sign · ruled by {RULER[s]} · spans this sign's 30° of the belt
        </p>
      </div>
    );
  }

  if (info.type === "planet" && planet) {
    const dig = dignityOf(planet.name, planet.sign_id);
    return (
      <div className="flex items-start gap-3">
        <div className="shrink-0 w-11 h-11 border border-border flex items-center justify-center text-foreground">
          <svg width={22} height={22} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round">
            {GLYPH[planet.name]}
          </svg>
        </div>
        <div className="min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-display text-xl text-foreground leading-none">{planet.name}</span>
            {planet.is_retrograde && <span className="font-mono text-[10px] uppercase text-muted-foreground border border-border px-1.5 py-0.5">℞</span>}
            {dig.type !== "neutral" && (
              <span className={`font-mono text-[10px] uppercase border px-1.5 py-0.5 ${DIG_TONE[dig.type]}`}>{dig.mark} {dig.label}</span>
            )}
          </div>
          <p className="font-body text-[14px] text-foreground mt-1.5">
            {planet.sign} {planet.degree_in_sign != null ? `${planet.degree_in_sign.toFixed(1)}°` : ""} · House {planet.house}
          </p>
          <p className="font-body text-[13px] text-muted-foreground leading-snug mt-1">{MEANING[planet.name]}</p>
        </div>
      </div>
    );
  }

  if (info.type === "lagna") {
    const deg = ascendant.degree_in_sign != null ? `${ascendant.degree_in_sign.toFixed(1)}°` : "";
    return (
      <div>
        <span className="font-mono text-[10px] tracking-[0.18em] uppercase text-muted-foreground">Ascendant · Lagna</span>
        <p className="font-display text-2xl text-foreground leading-tight mt-1">
          {SIGN_NAMES[ascendant.sign_id]} {deg} rising
        </p>
        <p className="font-body text-[13px] text-muted-foreground leading-snug mt-1.5">
          The sign on your eastern horizon at birth. It becomes your 1st house: your body,
          temperament and the lens you meet the world through. Every other house counts from here.
        </p>
      </div>
    );
  }

  return (
    <div>
      <span className="font-mono text-[10px] tracking-[0.18em] uppercase text-muted-foreground">Geocentric View · You</span>
      <p className="font-body text-[13px] text-muted-foreground leading-snug mt-1.5">
        Vedic astrology is drawn from Earth, your exact spot, looking out. Every planet here
        sits where it truly appeared in your sky, against the band of the zodiac.
      </p>
    </div>
  );
};

export default SkySnapshot;
