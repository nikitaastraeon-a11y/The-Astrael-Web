import { useEffect, useState } from "react";
import { computeSky, type SkyNow } from "@/lib/skyData";

/**
 * SkyStrip — one live reading, one line. Sidereal time, the Sun's sidereal
 * sign and degree, the Moon's illumination. Replaces the old corner-pinned
 * DataHUD and the hero's SkyNowPanel card: the same three facts said once,
 * plainly, instead of twice on the page.
 */
const SkyStrip = () => {
  const [sky, setSky] = useState<SkyNow>(() => computeSky());

  useEffect(() => {
    const id = setInterval(() => setSky(computeSky()), 1000);
    return () => clearInterval(id);
  }, []);

  return (
    <p className="font-code text-[11px] md:text-[12px] tracking-[0.08em] uppercase text-muted-foreground tabular-nums text-center over-stars">
      Sidereal {sky.lst}
      <span className="text-foreground/30 mx-3">·</span>
      Sun <span className="text-foreground/50 mx-0.5">{sky.sunGlyph}</span>{" "}
      {sky.sunSign} {sky.sunDeg}
      <span className="text-foreground/30 mx-3">·</span>
      Moon <span className="text-foreground/50 mx-0.5">●</span>{" "}
      {sky.moonIllum.toFixed(0)}% lit
    </p>
  );
};

export default SkyStrip;
