import { useEffect, useState } from "react";
import { computeSky, type SkyNow } from "@/lib/skyData";

/**
 * DataHUD — persistent mission-control instrument readouts pinned to the
 * screen corners. Values are live and tick every second: Julian Date, Local
 * Sidereal Time, Lahiri ayanamsa, Moon illumination, Sun's sidereal position.
 */

const Cell = ({ label, value, glyph }: { label: string; value: string; glyph?: string }) => (
  <div className="flex items-center justify-between gap-4 leading-none">
    <span className="hud-label">{label}</span>
    <span className="font-code text-[10px] text-foreground/80 tabular-nums tracking-tight">
      {glyph && <span className="text-foreground/50 mr-1">{glyph}</span>}
      {value}
    </span>
  </div>
);

const DataHUD = () => {
  const [sky, setSky] = useState<SkyNow>(() => computeSky());

  useEffect(() => {
    const id = setInterval(() => setSky(computeSky()), 1000);
    return () => clearInterval(id);
  }, []);

  return (
    <>
      {/* Top-right · live sidereal feed (below the nav) */}
      <div className="fixed top-[86px] right-4 z-30 hidden md:block pointer-events-none text-right">
        <div className="flex items-center justify-end gap-1.5 mb-1.5">
          <span className="hud-label">live · sidereal feed</span>
          <span className="w-1.5 h-1.5 rounded-full bg-foreground/70 data-pulse" />
        </div>
        <div className="space-y-1 min-w-[180px] border-r border-border/60 pr-2.5">
          <Cell label="LST" value={sky.lst} />
          <Cell label="UTC" value={sky.utc} />
          <Cell label="JD" value={sky.jdStr} />
        </div>
      </div>

      {/* Bottom-left · ephemeris */}
      <div className="fixed bottom-4 left-4 z-30 hidden md:block pointer-events-none">
        <div className="flex items-center gap-1.5 mb-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-foreground/70 data-pulse" />
          <span className="hud-label">ephemeris · J2000</span>
        </div>
        <div className="space-y-1 min-w-[180px] border-l border-border/60 pl-2.5">
          <Cell label="Ayanāṃśa" value={sky.ayanamsa} />
          <Cell label="Sun" value={`${sky.sunSign} ${sky.sunDeg}`} glyph={sky.sunGlyph} />
          <Cell label="Moon" value={`${sky.moonIllum.toFixed(0)}%`} glyph={sky.moonGlyph} />
        </div>
      </div>
    </>
  );
};

export default DataHUD;
