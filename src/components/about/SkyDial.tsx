import { useEffect, useRef, useState, type CSSProperties } from "react";
import NightSky from "@/components/sky/NightSky";
import DaySky from "@/components/sky/DaySky";
import TwilightSky from "@/components/sky/TwilightSky";
import ShootingStars from "@/components/sky/ShootingStars";
import Star from "@/components/sky/Star";

// The About hero: one window, four skies. It opens on the visitor's own hour and
// a dial scrubs through the day, crossfading Night → Dawn → Day → Dusk → Night.

type Phase = "night" | "dawn" | "day" | "dusk";

// [from, to, base layer, layer fading in on top]
const SEGMENTS: [number, number, Phase, Phase][] = [
  [0, 4.5, "night", "night"], [4.5, 6, "night", "dawn"], [6, 7, "dawn", "dawn"], [7, 8.5, "dawn", "day"],
  [8.5, 16.5, "day", "day"], [16.5, 18, "day", "dusk"], [18, 19, "dusk", "dusk"], [19, 20.5, "dusk", "night"],
  [20.5, 24, "night", "night"],
];
const PRESETS: { phase: Phase; label: string; hour: number }[] = [
  { phase: "dawn", label: "Dawn", hour: 6.5 }, { phase: "day", label: "Day", hour: 12 },
  { phase: "dusk", label: "Dusk", hour: 18.5 }, { phase: "night", label: "Night", hour: 23 },
];

function blend(h: number) {
  const [from, to, base, top] = SEGMENTS.find(([a, b]) => h >= a && h < b) ?? SEGMENTS[0];
  const t = base === top ? 0 : (h - from) / (to - from);
  return { base, top, t, dominant: t < .5 ? base : top };
}
const fmt = (h: number) => {
  const hh = Math.floor(h) % 24, mm = Math.floor((h % 1) * 60);
  return `${((hh + 11) % 12) + 1}:${String(mm).padStart(2, "0")} ${hh < 12 ? "am" : "pm"}`;
};
const ease = (x: number) => 1 - Math.pow(1 - x, 3);

export default function SkyDial() {
  const now = () => { const d = new Date(); return d.getHours() + d.getMinutes() / 60; };
  // 9pm in the server HTML and on the first browser render (they must match); the effect below sweeps in from the real hour.
  const [hour, setHour] = useState(21);
  const [touched, setTouched] = useState(false);
  const tween = useRef(0);

  // Glide the dial to an hour. On load it sweeps in from a few hours earlier so the motion invites a drag.
  const glide = (from: number, to: number, ms: number) => {
    cancelAnimationFrame(tween.current);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { setHour(to); return; }
    const start = performance.now();
    const step = (t: number) => {
      const k = Math.min(1, (t - start) / ms);
      setHour(((from + (to - from) * ease(k)) % 24 + 24) % 24);
      if (k < 1) tween.current = requestAnimationFrame(step);
    };
    tween.current = requestAnimationFrame(step);
  };
  useEffect(() => { const h = now(); glide(h - 5, h, 2600); return () => cancelAnimationFrame(tween.current); }, []);

  const { base, top, t, dominant } = blend(hour);
  const layer = (p: Phase): CSSProperties =>
    p === base ? { opacity: 1, zIndex: 0 } : p === top ? { opacity: t, zIndex: 1 } : { opacity: 0, visibility: "hidden" };

  // Sun rides the arc from 5:30 to 18:30; the moon takes the other half of the day.
  const sunK = (hour - 5.5) / 13, moonK = (((hour - 18.5) % 24) + 24) % 24 / 11;
  const orb = (k: number): CSSProperties => ({
    // Same quadratic curve as the dashed arc path below (M8 80 Q50 -44 92 80).
    left: `${8 + 84 * k}%`, top: `${80 - 248 * k * (1 - k)}%`,
    opacity: k > 0 && k < 1 ? Math.min(1, Math.sin(Math.PI * k) * 4) : 0,
  });
  const current = PRESETS.find(p => p.phase === dominant)!;

  return (
    <header className={`ab-hero is-${dominant === "day" || dominant === "dawn" ? "light" : "dark"}`}>
      <div className="ab-layer" style={layer("night")}><NightSky trees density={0.9} /><ShootingStars /></div>
      <div className="ab-layer" style={layer("dawn")}><TwilightSky variant="dawn" /></div>
      <div className="ab-layer" style={layer("day")}><DaySky birds={3} clouds={4} /></div>
      <div className="ab-layer" style={layer("dusk")}><TwilightSky variant="dusk" moon={false} /><ShootingStars count={1} /></div>

      <svg className="ab-arc" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        <path d="M8 80 Q50 -44 92 80" fill="none" vectorEffect="non-scaling-stroke" />
      </svg>
      <span className="ab-orb ab-sun" style={orb(sunK)} aria-hidden="true" />
      <span className="ab-orb ab-moon" style={orb(moonK)} aria-hidden="true" />

      <div className="ab-hero-copy">
        <p className="al-eyebrow"><Star size={12} />About The Astrael</p>
        <h1>Two people,<br />one sky.</h1>
        <p className="ab-deck">An astrologer and a data scientist, turning the moment you were born into something you can read, see and keep.</p>
      </div>

      <div className="ab-dial">
        <div className="ab-dial-read">
          <span>{touched ? "The sky at" : "The sky where you are"}</span>
          <strong>{fmt(hour)} · {current.label}</strong>
        </div>
        <input type="range" min={0} max={23.99} step={0.05} value={hour} aria-label="Time of day"
          aria-valuetext={`${fmt(hour)}, ${current.label}`}
          onChange={e => { cancelAnimationFrame(tween.current); setTouched(true); setHour(+e.target.value); }} />
        <div className="ab-chips" role="group" aria-label="Jump to a sky">
          {PRESETS.map(p => (
            <button key={p.phase} type="button" aria-pressed={dominant === p.phase}
              onClick={() => { setTouched(true); glide(hour, p.hour + (p.hour < hour ? 24 : 0), 1400); }}>
              {p.label}
            </button>
          ))}
        </div>
      </div>
    </header>
  );
}
