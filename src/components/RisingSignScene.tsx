import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { zodiacSigns } from "@/data/zodiacData";

/**
 * RisingSignScene — an animated horizon diagram of how the Ascendant (Lagna)
 * is born: you stand at the centre looking east, the zodiac wheel turns, and
 * whichever sign is climbing over the eastern horizon is your rising sign.
 *
 * Pure B&W line-art on an SVG, matching the observatory aesthetic.
 */

const CX = 380, CY = 250, R = 168;
const D2R = Math.PI / 180;

// One mini constellation (star-dots + lines), drawn around its own origin.
const Constellation = ({ idx, bright }: { idx: number; bright: boolean }) => {
  const sign = zodiacSigns[idx];
  const sc = 0.34;
  return (
    <g transform={`scale(${sc}) translate(-65,-50)`}
      style={{ transition: "opacity 0.6s ease" }}
      opacity={bright ? 1 : 0.62}>
      {sign.lines.map(([a, b]: [number, number], i: number) => (
        <line key={i}
          x1={sign.stars[a].cx} y1={sign.stars[a].cy}
          x2={sign.stars[b].cx} y2={sign.stars[b].cy}
          stroke="currentColor" strokeWidth={bright ? 1.8 : 1.3}
          opacity={bright ? 0.9 : 0.6} />
      ))}
      {sign.stars.map((s: any, i: number) => (
        <circle key={i} cx={s.cx} cy={s.cy}
          r={(s.bright ? 2.8 : 2) * (bright ? 1.2 : 1)}
          fill="currentColor" opacity={bright ? 1 : 0.75} />
      ))}
    </g>
  );
};

const RisingSignScene = ({ lockIndex }: { lockIndex?: number }) => {
  const locked = typeof lockIndex === "number";
  const [auto, setAuto] = useState(3); // start on Cancer (matches the demo chart)

  useEffect(() => {
    if (locked) return;
    const id = setInterval(() => setAuto((i) => (i + 1) % 12), 3400);
    return () => clearInterval(id);
  }, [locked]);

  const idx = locked ? (lockIndex as number) : auto;
  const rising = zodiacSigns[idx];

  return (
    <div className="w-full max-w-3xl mx-auto">
      <div className="relative frame-corners border border-border/60 glass-card overflow-hidden">

        {/* rising readout */}
        <div className="absolute top-3 left-3 z-10 flex items-center gap-2">
          {!locked && <span className="w-1.5 h-1.5 rounded-full bg-foreground/70 data-pulse" />}
          <span className="hud-label">{locked ? "your rising sign" : "rising now"}</span>
        </div>
        <div className="absolute top-3 right-3 z-10 text-right">
          <motion.div key={idx} initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }}
            className="font-tech text-lg leading-none text-foreground">
            {rising.name}
          </motion.div>
          <span className="font-mono text-[9px] tracking-[0.18em] uppercase text-muted-foreground/70">
            {rising.element} · ascending
          </span>
        </div>

        <svg viewBox="0 0 760 480" className="w-full" style={{ fontFamily: "var(--font-mono), monospace" }}>
          <defs>
            <linearGradient id="earthFade" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="hsl(var(--background))" stopOpacity="0" />
              <stop offset="34%" stopColor="hsl(var(--background))" stopOpacity="0.86" />
              <stop offset="100%" stopColor="hsl(var(--background))" stopOpacity="1" />
            </linearGradient>
            <linearGradient id="beam" x1="0" y1="1" x2="0" y2="0">
              <stop offset="0%" stopColor="currentColor" stopOpacity="0.35" />
              <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
            </linearGradient>
          </defs>

          {/* faint celestial circle */}
          <circle cx={CX} cy={CY} r={R} fill="none" stroke="currentColor"
            className="text-border" strokeWidth={1} strokeDasharray="2 4" opacity={0.6} />

          {/* rotating zodiac ring */}
          <g transform={`translate(${CX},${CY})`} className="text-foreground">
            <motion.g animate={{ rotate: -idx * 30 }}
              transition={{ duration: 1.3, ease: [0.4, 0, 0.2, 1] }}>
              {zodiacSigns.map((_, i) => {
                const a = i * 30 * D2R;
                const x = Math.cos(a) * R;
                const y = Math.sin(a) * R;
                return (
                  <g key={i} transform={`translate(${x},${y})`}>
                    <Constellation idx={i} bright={i === idx} />
                  </g>
                );
              })}
            </motion.g>
          </g>

          {/* Earth — hides everything below the horizon (invisible sky) */}
          <rect x={0} y={CY} width={760} height={480 - CY} fill="url(#earthFade)" />

          {/* horizon line */}
          <line x1={70} y1={CY} x2={690} y2={CY} stroke="currentColor"
            className="text-foreground" strokeWidth={1} opacity={0.5} />
          <text x={92} y={CY + 20} className="fill-muted-foreground" fontSize={11}
            style={{ letterSpacing: "0.16em" }}>WEST · setting</text>
          <text x={668} y={CY + 20} textAnchor="end" className="fill-foreground" fontSize={11} fontWeight={600}
            style={{ letterSpacing: "0.16em" }}>EAST · rising</text>

          {/* eastern rising gate */}
          <g className="text-foreground">
            <rect x={CX + R - 16} y={CY - 150} width={32} height={150} fill="url(#beam)" />
            <line x1={CX + R} y1={CY} x2={CX + R} y2={CY - 150} stroke="currentColor"
              strokeWidth={1} strokeDasharray="3 3" opacity={0.5} />
            {/* crosshair on the horizon point */}
            <circle cx={CX + R} cy={CY} r={4} fill="none" stroke="currentColor" strokeWidth={1.2} />
            <circle cx={CX + R} cy={CY} r={1.2} fill="currentColor" />
            <text x={CX + R} y={CY - 158} textAnchor="middle" fontSize={9}
              className="fill-muted-foreground" style={{ letterSpacing: "0.2em" }}>ASC ↑</text>
          </g>

          {/* observer at the centre, looking east */}
          <g transform={`translate(${CX},${CY})`} className="text-foreground">
            {/* line of sight to the east */}
            <line x1={8} y1={-6} x2={R - 22} y2={-2} stroke="currentColor"
              strokeWidth={1} strokeDasharray="2 3" opacity={0.45} />
            <text x={R / 2} y={-12} textAnchor="middle" fontSize={8.5}
              className="fill-muted-foreground" style={{ letterSpacing: "0.15em" }}>line of sight</text>
            {/* figure */}
            <circle cx={0} cy={-20} r={3.5} fill="currentColor" />
            <line x1={0} y1={-16} x2={0} y2={-4} stroke="currentColor" strokeWidth={1.4} />
            <line x1={0} y1={-12} x2={-5} y2={-7} stroke="currentColor" strokeWidth={1.4} />
            <line x1={0} y1={-12} x2={6} y2={-9} stroke="currentColor" strokeWidth={1.4} />
            <line x1={0} y1={-4} x2={-4} y2={4} stroke="currentColor" strokeWidth={1.4} />
            <line x1={0} y1={-4} x2={4} y2={4} stroke="currentColor" strokeWidth={1.4} />
            <text x={0} y={20} textAnchor="middle" fontSize={8.5}
              className="fill-muted-foreground" style={{ letterSpacing: "0.15em" }}>YOU · birthplace</text>
          </g>

          {/* ecliptic annotation */}
          <text x={CX} y={70} textAnchor="middle" fontSize={9}
            className="fill-muted-foreground/70" style={{ letterSpacing: "0.25em" }}>
            ◀ THE ZODIAC TURNS ▶
          </text>
        </svg>
      </div>

      {/* caption */}
      <p className="font-mono text-[10px] tracking-[0.12em] text-muted-foreground/70 text-center mt-3 leading-relaxed">
        {locked
          ? "this is the sign that was climbing over your eastern horizon the minute you were born"
          : "about every two hours a new sign clears the horizon. yours is whichever was rising at your birth minute"}
      </p>
    </div>
  );
};

export default RisingSignScene;
