import { useId } from "react";

/** The Astrael film grain: soft-light fractal noise laid over any scene. */
export default function Grain({ opacity = 0.23, seed = 18 }: { opacity?: number; seed?: number }) {
  const id = "grain" + useId().replace(/[^a-zA-Z0-9]/g, "");
  return (
    <svg className="al-grain" style={{ opacity }} aria-hidden="true">
      <filter id={id} x="0%" y="0%" width="100%" height="100%">
        <feTurbulence type="fractalNoise" baseFrequency=".82" numOctaves={3} stitchTiles="stitch" seed={seed} />
        <feColorMatrix type="saturate" values="0" />
      </filter>
      <rect width="100%" height="100%" filter={`url(#${id})`} />
    </svg>
  );
}
