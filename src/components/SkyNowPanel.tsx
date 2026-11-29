import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { computeSky, type SkyNow } from "@/lib/skyData";

/**
 * SkyNowPanel — the hero's live instrument readout. A small observatory
 * console showing the actual sky at this second: sidereal time, ayanamsa,
 * Sun's rāśi, Moon illumination, Julian date — all updating live.
 */

const Readout = ({
  label, value, glyph, delay,
}: { label: string; value: string; glyph?: string; delay: number }) => (
  <motion.div
    className="flex flex-col gap-1 px-3.5 py-2.5"
    initial={{ opacity: 0, y: 6 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay, duration: 0.5 }}
  >
    <span className="hud-label">{label}</span>
    <span className="font-code text-[13px] text-foreground tabular-nums tracking-tight">
      {glyph && <span className="text-foreground/55 mr-1">{glyph}</span>}
      {value}
    </span>
  </motion.div>
);

const SkyNowPanel = () => {
  const [sky, setSky] = useState<SkyNow>(() => computeSky());

  useEffect(() => {
    const id = setInterval(() => setSky(computeSky()), 1000);
    return () => clearInterval(id);
  }, []);

  // Moon arc fill for the little dial
  const arc = sky.moonIllum / 100;

  return (
    <motion.div
      className="relative scan-x glass-card frame-corners border border-border/70 max-w-md w-full overflow-hidden"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 1.25, duration: 0.7 }}
    >
      {/* header strip */}
      <div className="flex items-center justify-between px-3.5 py-2 border-b border-border/60">
        <div className="flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-foreground/70 data-pulse" />
          <span className="hud-label">the sky · right now</span>
        </div>
        <span className="font-code text-[9px] text-muted-foreground/60 tabular-nums">{sky.utc} UTC</span>
      </div>

      {/* readout grid */}
      <div className="grid grid-cols-2 divide-x divide-y divide-border/50">
        <Readout label="Sidereal Time" value={sky.lst} delay={1.35} />
        <Readout label="Ayanāṃśa" value={sky.ayanamsa} delay={1.42} />
        <Readout label="Sun" value={`${sky.sunSign} ${sky.sunDeg}`} glyph={sky.sunGlyph} delay={1.49} />
        <div className="flex items-center gap-3 px-3.5 py-2.5">
          {/* moon dial */}
          <svg viewBox="0 0 32 32" className="w-7 h-7 shrink-0">
            <circle cx="16" cy="16" r="13" fill="none" stroke="hsl(var(--border))" strokeWidth="1.5" />
            <circle
              cx="16" cy="16" r="13" fill="none"
              stroke="hsl(var(--foreground) / 0.7)" strokeWidth="1.5"
              strokeDasharray={`${arc * 81.68} 81.68`}
              strokeLinecap="round"
              transform="rotate(-90 16 16)"
            />
            <text x="16" y="20" textAnchor="middle" fontSize="11" className="fill-foreground/70">
              {sky.moonGlyph}
            </text>
          </svg>
          <div className="flex flex-col gap-1">
            <span className="hud-label">Moon</span>
            <span className="font-code text-[13px] text-foreground tabular-nums">{sky.moonIllum.toFixed(0)}% lit</span>
          </div>
        </div>
      </div>

      {/* footer strip */}
      <div className="px-3.5 py-1.5 border-t border-border/60 flex items-center justify-between">
        <span className="hud-label">JD {sky.jdStr}</span>
        <span className="hud-label">lahiri · whole-sign</span>
      </div>
    </motion.div>
  );
};

export default SkyNowPanel;
