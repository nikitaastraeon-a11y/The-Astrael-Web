import { useEffect, useRef, type CSSProperties } from "react";
import Grain from "./Grain";
import { STAR_PATH } from "./Star";

// The Astrael twilight skies: the two hours between Day and Night.
// Dawn: indigo lifting into rose and peach, the last stars fading, sun glow on the right.
// Dusk: violet sinking into coral, the first stars arriving, a crescent moon.
// Same language as NightSky / DaySky: film grain, soft drifting cloud streaks, tree line.

export type TwilightVariant = "dawn" | "dusk";

const PALETTE: Record<TwilightVariant, {
  sky: string; glow: string; streak: string; land: string; starAlpha: number; stars: number;
}> = {
  dawn: {
    sky: "linear-gradient(180deg, #24335e 0%, #4f5487 24%, #9a7fa8 46%, #e6a9a6 66%, #f8cfb4 84%, #fde6cc 100%)",
    // The sun rises on the left (east of the About dial's arc) and sets on the right.
    glow: "radial-gradient(ellipse 55% 42% at 20% 100%, #fff1cf 0%, #ffd9a8aa 28%, #ffc0a000 70%)",
    streak: "#fff3ea",
    land: "#2b2a44",
    starAlpha: .55, stars: .45,
  },
  dusk: {
    sky: "linear-gradient(180deg, #16203f 0%, #2c3263 22%, #5d4a83 42%, #a85a86 62%, #e07f7f 80%, #f4ad83 100%)",
    glow: "radial-gradient(ellipse 60% 45% at 82% 100%, #ffd2a8 0%, #f59a8a99 30%, #e0708000 72%)",
    streak: "#ffd6d6",
    land: "#1a1630",
    starAlpha: .8, stars: .8,
  },
};

const STREAKS = [
  { top: "38%", w: "46%", h: "7%", dur: "140s", delay: "-30s", o: .5 },
  { top: "54%", w: "62%", h: "9%", dur: "110s", delay: "-80s", o: .55 },
  { top: "68%", w: "38%", h: "6%", dur: "160s", delay: "-12s", o: .4 },
];

// Bright stars that twinkle in the logo shape. Positions in % of the box.
const GLINTS = [
  { x: 12, y: 14, s: 11, d: "3.8s", p: "-1s" }, { x: 31, y: 8, s: 8, d: "4.6s", p: "-2.2s" },
  { x: 58, y: 18, s: 13, d: "5.2s", p: "-.4s" }, { x: 83, y: 10, s: 9, d: "4.1s", p: "-3s" },
  { x: 70, y: 30, s: 7, d: "3.4s", p: "-1.6s" }, { x: 22, y: 34, s: 7, d: "4.9s", p: "-2.8s" },
];

export default function TwilightSky({ variant = "dusk", moon = variant === "dusk", land = true, still = false }: {
  variant?: TwilightVariant; moon?: boolean; land?: boolean; still?: boolean;
}) {
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const p = PALETTE[variant];

  // A static field of small stars, thick at the zenith and thinning toward the warm horizon.
  useEffect(() => {
    const el = root.current!, c = canvas.current!;
    let painted = "";
    const paint = () => {
      const W = el.clientWidth, H = el.clientHeight;
      if (!W || !H || painted === `${W}x${H}`) return;
      painted = `${W}x${H}`;
      const dpr = Math.min(devicePixelRatio || 1, 1.5);
      c.width = Math.round(W * dpr); c.height = Math.round(H * dpr);
      const ctx = c.getContext("2d")!;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      let seed = variant === "dawn" ? 611 : 977;
      const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
      const count = Math.round(Math.min(900, W * H / 900) * p.stars);
      for (let i = 0; i < count; i++) {
        const x = rnd() * W;
        const y = Math.pow(rnd(), 1.8) * H * .78;           // bias toward the top
        const fade = 1 - y / (H * .78);
        const r = .3 + Math.pow(rnd(), 3) * 1.1;
        ctx.fillStyle = `rgba(255,244,226,${(.15 + rnd() * .6) * fade * p.starAlpha})`;
        ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
      }
    };
    const ro = new ResizeObserver(paint);
    ro.observe(el); paint();
    return () => ro.disconnect();
  }, [variant, p.stars, p.starAlpha]);

  return (
    <div ref={root} className={`al-sky al-twilight al-twilight--${variant}${still ? " is-still" : ""}`} aria-hidden="true"
      style={{ background: p.sky } as CSSProperties}>
      <div className="al-tw-glow" style={{ background: p.glow }} />
      <canvas ref={canvas} className="al-tw-stars" />
      {GLINTS.slice(0, variant === "dawn" ? 3 : 6).map((g, i) => (
        <svg key={i} className="al-tw-glint" viewBox="220 60 760 760"
          style={{ left: `${g.x}%`, top: `${g.y}%`, width: g.s, height: g.s, "--d": g.d, "--p": g.p } as CSSProperties}>
          <path d={STAR_PATH} fill="#fbe9be" />
        </svg>
      ))}
      {moon && (
        <svg className="al-tw-moon" viewBox="0 0 100 100">
          <defs>
            <mask id={`moon-${variant}`}><rect width="100" height="100" fill="#fff" /><circle cx="64" cy="40" r="34" fill="#000" /></mask>
          </defs>
          <circle cx="50" cy="50" r="34" fill="#fbe9be" mask={`url(#moon-${variant})`} />
        </svg>
      )}
      {STREAKS.map((s, i) => (
        <div key={i} className="al-tw-streak"
          style={{ top: s.top, width: s.w, height: s.h, "--dur": s.dur, "--delay": s.delay, opacity: s.o, background: `radial-gradient(ellipse at center, ${p.streak}cc 0%, ${p.streak}00 70%)` } as CSSProperties} />
      ))}
      {land && (
        <svg className="al-tw-land" viewBox="0 0 1440 220" preserveAspectRatio="xMidYMax slice">
          <path fill={p.land} opacity=".55" d="M0 150 C180 118 320 126 480 140 C640 154 760 120 920 112 C1080 104 1240 132 1440 120 L1440 220 L0 220 Z" />
          <path fill={p.land} d="M0 178 C160 160 300 170 440 176 C600 184 720 160 880 158 C1040 156 1200 176 1440 168 L1440 220 L0 220 Z" />
          {/* A few lone trees on the ridge, like the night scene's branches seen from afar. */}
          {[[140, 170, 1], [196, 168, .7], [1010, 158, 1.15], [1062, 160, .8], [1290, 168, .9]].map(([x, y, k], i) => (
            <g key={i} fill={p.land} transform={`translate(${x} ${y}) scale(${k})`}>
              <rect x="-2" y="-30" width="4" height="32" />
              <ellipse cx="0" cy="-40" rx="14" ry="20" /><ellipse cx="-8" cy="-28" rx="10" ry="12" /><ellipse cx="9" cy="-30" rx="10" ry="13" />
            </g>
          ))}
        </svg>
      )}
      <Grain opacity={0.28} seed={variant === "dawn" ? 41 : 57} />
    </div>
  );
}
