import { useEffect, useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from "react";
import { useNow } from "@/hooks/useNow";
import { Link } from "@/lib/router";
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform, type MotionValue } from "framer-motion";
import { ArrowUpRight, ArrowRight } from "lucide-react";
import Grain from "@/components/sky/Grain";
import NightSky from "@/components/sky/NightSky";
import TwilightSky from "@/components/sky/TwilightSky";
import ShootingStars from "@/components/sky/ShootingStars";
import Star from "@/components/sky/Star";

// Home page, straight under the hero: the tools worth opening first, in the order a visitor
// needs them (yourself, today, the people you love, places, design, then the studios).
// Every tile is a paper card holding a framed window of art that answers the pointer,
// the same language as the About and Reviews pages: tilt, skies, things that light up.

const MotionLink = motion.create(Link);
const ease = [.2, .7, .2, 1] as const;

/* ---------- Shared pointer: tilt for the card, a 0..1 position for the art ---------- */
type Pointer = { px: MotionValue<number>; py: MotionValue<number>; hot: boolean };

function useTile() {
  const still = useReducedMotion();
  const rx = useSpring(0, { stiffness: 150, damping: 18 }), ry = useSpring(0, { stiffness: 150, damping: 18 });
  const px = useMotionValue(.5), py = useMotionValue(.5);
  const [hot, setHot] = useState(false);
  const onPointerMove = (e: PointerEvent<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    px.set(x); py.set(y);
    e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
    e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
    if (!still && e.pointerType === "mouse") { ry.set((x - .5) * 7); rx.set(-(y - .5) * 7); }
  };
  const onPointerEnter = () => setHot(true);
  const onPointerLeave = () => { setHot(false); rx.set(0); ry.set(0); px.set(.5); py.set(.5); };
  return { pointer: { px, py, hot } as Pointer, style: { rotateX: rx, rotateY: ry }, handlers: { onPointerMove, onPointerEnter, onPointerLeave } };
}

function Tile({ id, to, i, label, title, copy, children, lead }: {
  id: string; to: string; i: number; label: ReactNode; title: ReactNode; copy?: string; lead?: ReactNode;
  children: (p: Pointer) => ReactNode;
}) {
  const { pointer, style, handlers } = useTile();
  return (
    <MotionLink to={to} className={`al-tile al-tile--${id}`} style={style} {...handlers}
      initial={{ opacity: 0, y: 28 }} whileInView={{ opacity: 1, y: 0 }} whileHover={{ y: -4 }}
      viewport={{ once: true, margin: "-60px" }} transition={{ duration: .7, ease, delay: i * .07 }}>
      <span className="al-tile-window" aria-hidden="true">{children(pointer)}</span>
      <span className="al-tile-body">
        <span className="al-tile-text">
          <small>{label}</small>
          <h3>{title}</h3>
          {copy && <p>{copy}</p>}
        </span>
        {lead ?? <span className="al-tile-go" aria-hidden="true"><ArrowUpRight size={17} strokeWidth={1.8} /></span>}
      </span>
    </MotionLink>
  );
}

export default function FeatureBento() {
  const moon = moonPhase(useNow());
  return (
    <section className="al-bento-wrap" aria-labelledby="bento-title">
      <header className="al-bento-head">
        <div>
          <p className="al-eyebrow">Start here</p>
          <h2 id="bento-title">Everything your sky can show you</h2>
        </div>
        <Link to="/sky-now" className="al-link">See the sky right now<ArrowRight size={16} strokeWidth={2} aria-hidden="true" /></Link>
      </header>

      <div className="al-bento">
        <Tile id="chart" to="/vedic-chart" i={0} label="Recommended first · Vedic birth chart" title="Understand yourself"
          copy="Your birth chart and the patterns that make you, you."
          lead={<span className="al-tile-cta"><span className="al-btn">Explore my chart<ArrowRight size={18} strokeWidth={2} aria-hidden="true" /></span><em>Free · takes 2 minutes</em></span>}>
          {(p) => <ZodiacWindow p={p} />}
        </Tile>
        <Tile id="today" to="/horoscope" i={1} label={`Today · ${moon.name}`} title="Your day, hour by hour">
          {() => <MoonWindow frac={moon.frac} lit={moon.lit} />}
        </Tile>
        <Tile id="pair" to="/synastry" i={2} label="Synastry" title="Where two charts meet" copy="Move closer and watch them light up.">
          {(p) => <PairWindow p={p} />}
        </Tile>
        <Tile id="map" to="/astrocartography" i={3} label="Astrocartography" title="Where on Earth you shine">
          {(p) => <MapWindow p={p} />}
        </Tile>
        <Tile id="hd" to="/human-design" i={4} label="Human Design" title="Your bodygraph">
          {(p) => <BodygraphWindow p={p} />}
        </Tile>
        <Tile id="readings" to="/shop" i={5} label="Personal readings" title="Your chart, read by Nikita" copy="Pick the question that matters most right now.">
          {(p) => <ReadingsWindow p={p} />}
        </Tile>
        <Tile id="aura" to="/aura-studio" i={6} label="Aura Studio" title="Your chart, painted as colour" copy="Move across it: the light follows you.">
          {(p) => <AuraWindow p={p} />}
        </Tile>
        <Tile id="poster" to="/astro-poster" i={7} label="Poster studio" title="Frame the sky you were born under">
          {(p) => <PosterWindow p={p} />}
        </Tile>
      </div>
    </section>
  );
}

/* ---------- 1. Birth chart: point at the wheel, it names the sign ---------- */
const SIGNS = [
  ["♈", "Aries", "Mesha", "Mars"], ["♉", "Taurus", "Vrishabha", "Venus"], ["♊", "Gemini", "Mithuna", "Mercury"],
  ["♋", "Cancer", "Karka", "the Moon"], ["♌", "Leo", "Simha", "the Sun"], ["♍", "Virgo", "Kanya", "Mercury"],
  ["♎", "Libra", "Tula", "Venus"], ["♏", "Scorpio", "Vrishchika", "Mars"], ["♐", "Sagittarius", "Dhanu", "Jupiter"],
  ["♑", "Capricorn", "Makara", "Saturn"], ["♒", "Aquarius", "Kumbha", "Saturn"], ["♓", "Pisces", "Meena", "Jupiter"],
] as const;
const vs = (g: string) => g + "︎"; // text presentation, never emoji
// Rounded: Math.sin/cos differ in the last digit between Node and the browser, which would break hydration.
const round = (n: number) => Math.round(n * 1000) / 1000;
const polar = (r: number, deg: number) => [round(r * Math.sin((deg * Math.PI) / 180)), round(-r * Math.cos((deg * Math.PI) / 180))];
function sector(r1: number, r2: number, a: number, b: number) {
  const [x1, y1] = polar(r2, a), [x2, y2] = polar(r2, b), [x3, y3] = polar(r1, b), [x4, y4] = polar(r1, a);
  return `M${x1} ${y1} A${r2} ${r2} 0 0 1 ${x2} ${y2} L${x3} ${y3} A${r1} ${r1} 0 0 0 ${x4} ${y4} Z`;
}

function ZodiacWindow({ p }: { p: Pointer }) {
  const svg = useRef<SVGSVGElement>(null);
  const [sign, setSign] = useState(4);
  const [pointing, setPointing] = useState(false);

  // While nobody points, the wheel reads its signs out one by one.
  useEffect(() => {
    if (pointing) return;
    const t = window.setInterval(() => setSign((s) => (s + 1) % 12), 2400);
    return () => window.clearInterval(t);
  }, [pointing]);
  useEffect(() => { if (!p.hot) setPointing(false); }, [p.hot]);

  const onMove = (e: PointerEvent<SVGSVGElement>) => {
    const r = svg.current!.getBoundingClientRect();
    const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
    const deg = ((Math.atan2(dx, -dy) * 180) / Math.PI + 360) % 360;
    setPointing(true);
    setSign(Math.floor(deg / 30));
  };
  const [g, en, sa, ruler] = SIGNS[sign];

  return (
    <span className="al-win al-win--night">
      <NightSky trees={false} density={0.7} />
      <ShootingStars count={2} />
      <svg ref={svg} viewBox="-120 -120 240 240" className="al-zodiac" onPointerMove={onMove}>
        <circle r="112" className="zw-line" />
        <circle r="86" className="zw-line" />
        <circle r="50" className="zw-line zw-line--faint" />
        <path d={sector(86, 112, sign * 30, sign * 30 + 30)} className="zw-hit" />
        {SIGNS.map(([glyph], k) => {
          const [x, y] = polar(99, k * 30 + 15);
          return (
            <g key={k}>
              <line x1={polar(86, k * 30)[0]} y1={polar(86, k * 30)[1]} x2={polar(112, k * 30)[0]} y2={polar(112, k * 30)[1]} className="zw-line" />
              <text x={x} y={y} className={"zw-glyph" + (k === sign ? " is-on" : "")}>{vs(glyph)}</text>
            </g>
          );
        })}
        <g className="zw-spin"><circle r="3.6" cy="-86" className="zw-planet" /></g>
        <g className="zw-spin zw-spin--b"><circle r="2.8" cx="50" className="zw-planet zw-planet--soft" /></g>
        <motion.g key={sign} initial={{ opacity: 0, scale: .85 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: .4, ease }}>
          <text y="-8" className="zw-centre-glyph">{vs(g)}</text>
          <text y="22" className="zw-centre-name">{en} · {sa}</text>
          <text y="36" className="zw-centre-ruler">ruled by {ruler}</text>
        </motion.g>
      </svg>
      <span className="al-win-hint">Point at a sign</span>
    </span>
  );
}

/* ---------- 2. Today: tonight's real moon over dusk ---------- */
const PHASES = ["New moon", "Waxing crescent", "First quarter", "Waxing gibbous", "Full moon", "Waning gibbous", "Last quarter", "Waning crescent"];
function moonPhase(d: Date) {
  const syn = 29.530588853, ref = Date.UTC(2000, 0, 6, 18, 14) / 864e5;
  const age = (((d.getTime() / 864e5 - ref) % syn) + syn) % syn;
  const frac = age / syn;
  return { frac, name: PHASES[Math.round(frac * 8) % 8], lit: Math.round(((1 - Math.cos(2 * Math.PI * frac)) / 2) * 100) };
}
function MoonWindow({ frac, lit }: { frac: number; lit: number }) {
  const r = 30, k = Math.cos(2 * Math.PI * frac), waxing = frac < .5;
  const d = `M0 ${-r} A ${r} ${r} 0 0 1 0 ${r} A ${Math.abs(k) * r} ${r} 0 0 ${k < 0 ? 1 : 0} 0 ${-r} Z`;
  return (
    <span className="al-win al-win--dusk">
      <TwilightSky variant="dusk" moon={false} land={false} />
      <svg viewBox="-50 -50 100 100" className="al-moon">
        <circle r="44" className="mw-halo" />
        <circle r={r} className="mw-dark" />
        <path d={d} className="mw-lit" transform={waxing ? undefined : "scale(-1 1)"} />
      </svg>
      <span className="al-win-chip">{lit}% lit tonight</span>
    </span>
  );
}

/* ---------- 3. Synastry: the second chart follows you; where they overlap, light ---------- */
function PairWindow({ p }: { p: Pointer }) {
  const sx = useSpring(p.px, { stiffness: 90, damping: 16 });
  const left = useTransform(sx, [0, 1], ["44%", "84%"]);
  const glow = useTransform(sx, [0, .35, .75, 1], [1, 1, .25, .1]);
  const mid = useTransform(sx, (v) => `${(36 + 44 + v * 40) / 2}%`);
  return (
    <span className="al-win al-win--dawn">
      <TwilightSky variant="dawn" land={false} />
      <span className="pw-orb pw-orb--a" />
      <motion.span className="pw-orb pw-orb--b" style={{ left }} />
      <motion.span className="pw-seam" style={{ opacity: glow, left: mid }}><Star size={22} /></motion.span>
    </span>
  );
}

/* ---------- 4. Astrocartography: a dotted world; the nearest planet line wakes up ---------- */
const LINES = [
  { x: 18, d: "M18 0 C 30 30, 10 60, 22 100", name: "Sun line", hint: "where you’re seen" },
  { x: 42, d: "M42 0 C 34 35, 52 65, 40 100", name: "Venus line", hint: "love comes easier" },
  { x: 64, d: "M64 0 C 72 30, 56 70, 66 100", name: "Jupiter line", hint: "luck and teachers" },
  { x: 86, d: "M86 0 C 80 35, 94 60, 84 100", name: "Moon line", hint: "a place that feels like home" },
];
function MapWindow({ p }: { p: Pointer }) {
  const [near, setNear] = useState(1);
  const dots = useRef<[number, number][]>([]);
  if (!dots.current.length) {
    const land = [[22, 32, 15, 20], [30, 72, 8, 20], [52, 28, 13, 15], [55, 66, 9, 22], [76, 36, 17, 21], [86, 80, 7, 9]];
    for (let y = 4; y < 100; y += 6) for (let x = 2; x < 100; x += 3)
      if (land.some(([cx, cy, rx, ry]) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 < 1)) dots.current.push([x, y]);
  }
  useEffect(() => {
    if (p.hot) {
      const pick = (v: number) => {
        const x = v * 100;
        setNear(LINES.reduce((b, l, i) => (Math.abs(l.x - x) < Math.abs(LINES[b].x - x) ? i : b), 0));
      };
      pick(p.px.get());
      return p.px.on("change", pick);
    }
    const t = window.setInterval(() => setNear((n) => (n + 1) % LINES.length), 2600);
    return () => window.clearInterval(t);
  }, [p.hot, p.px]);
  const cx = useTransform(p.px, (v) => `${v * 100}%`), cy = useTransform(p.py, (v) => `${Math.min(v * 130, 96)}%`);
  const line = LINES[near];
  return (
    <span className="al-win al-win--paper">
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="mp-map">
        {dots.current.map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r=".55" className="mp-dot" />)}
        {LINES.map((l, i) => <path key={l.name} d={l.d} className={"mp-line mp-line--" + i + (i === near ? " is-on" : "")} vectorEffect="non-scaling-stroke" />)}
      </svg>
      {p.hot && <motion.span className="mp-you" style={{ left: cx, top: cy }} />}
      <motion.span key={near} className="al-win-chip mp-chip" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .35, ease }}>
        <i className={"mp-key mp-key--" + near} />{line.name}: {line.hint}
      </motion.span>
    </span>
  );
}

/* ---------- 5. Human Design: hover and the centres define, one after another ---------- */
function BodygraphWindow({ p }: { p: Pointer }) {
  const c = (d: number, on = false) => ({ className: "hd-centre" + (on ? " hd-centre--on" : ""), style: { "--d": d } as CSSProperties });
  return (
    <span className={"al-win al-win--paper" + (p.hot ? " is-hot" : "")}>
      <svg viewBox="0 0 100 130" className="hd-graph">
        <path d="M50 18 V100 M50 62 L22 86 M50 62 L78 86 M50 62 L68 64 M50 49 L22 86 M50 49 L78 86" className="hd-channel" />
        <path d="M50 18 V56 M50 62 L78 86 M50 49 L22 86" className="hd-channel hd-channel--on" pathLength={1} />
        <polygon points="50,4 61,18 39,18" {...c(0, true)} />
        <polygon points="39,24 61,24 50,38" {...c(1)} />
        <rect x="41" y="42" width="18" height="14" {...c(2, true)} />
        <polygon points="50,55 61,66 50,77 39,66" {...c(3, true)} />
        <polygon points="66,58 77,64 66,70" {...c(4)} />
        <rect x="41" y="88" width="18" height="16" {...c(5, true)} />
        <polygon points="12,78 28,86 12,94" {...c(6, true)} />
        <polygon points="88,78 72,86 88,94" {...c(7, true)} />
        <rect x="41" y="110" width="18" height="14" {...c(8)} />
      </svg>
    </span>
  );
}

/* ---------- 6. Readings: three written readings fanned out; the one nearest you rises ---------- */
const PAGES = ["Love & partnership", "Career & purpose", "The year ahead"];
function ReadingsWindow({ p }: { p: Pointer }) {
  const [lift, setLift] = useState<number | null>(null);
  useEffect(() => {
    if (!p.hot) { setLift(null); return; }
    const pick = (v: number) => setLift(Math.max(0, Math.min(2, Math.floor(v * 3))));
    pick(p.px.get());
    return p.px.on("change", pick);
  }, [p.hot, p.px]);
  return (
    <span className={"al-win al-win--wall rd-win" + (p.hot ? " is-hot" : "")}>
      {PAGES.map((t, i) => (
        <span key={t} className={"rd-page" + (lift === i ? " is-up" : "")} style={{ "--k": i - 1 } as CSSProperties}>
          <b>{t}</b>
          <i /><i /><i /><i style={{ width: "60%" }} />
          <em>Nikita</em>
        </span>
      ))}
    </span>
  );
}

/* ---------- 7. Aura Studio: the light follows the pointer and changes colour with it ---------- */
function AuraWindow({ p }: { p: Pointer }) {
  const sx = useSpring(p.px, { stiffness: 60, damping: 14 }), sy = useSpring(p.py, { stiffness: 60, damping: 14 });
  const left = useTransform(sx, (v) => `${15 + v * 70}%`), top = useTransform(sy, (v) => `${10 + v * 80}%`);
  const hue = useTransform(sx, (v) => `hue-rotate(${(v - .5) * 120}deg) blur(12px)`);
  return (
    <span className="al-win al-glow al-glow--aurora">
      <motion.span className="aw-orb" style={{ left, top, filter: hue }} />
      <Grain opacity={.35} seed={11} />
    </span>
  );
}

/* ---------- 8. Poster studio: a framed print that turns toward you ---------- */
function PosterWindow({ p }: { p: Pointer }) {
  const sx = useSpring(p.px, { stiffness: 120, damping: 14 }), sy = useSpring(p.py, { stiffness: 120, damping: 14 });
  const rotateY = useTransform(sx, [0, 1], [-18, 18]), rotateX = useTransform(sy, [0, 1], [12, -12]);
  const stars: [number, number, number][] = [[14, 18, 1.1], [30, 10, .8], [52, 22, 1.3], [66, 12, .7], [20, 40, .7], [72, 36, 1], [44, 8, .6], [60, 46, .8], [10, 54, .9]];
  return (
    <span className={"al-win al-win--wall" + (p.hot ? " is-hot" : "")}>
      <span className="ps-shadow" />
      <motion.span className="ps-frame" style={{ rotateX, rotateY }}>
        <svg viewBox="0 0 80 110">
          <rect width="80" height="110" fill="#14213a" />
          {stars.map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} className="ps-star" style={{ "--d": i } as CSSProperties} />)}
          <polyline points="14,18 30,10 44,8 52,22 72,36" className="ps-line" pathLength={1} />
          <circle cx="40" cy="66" r="17" className="ps-ring" />
          <circle cx="40" cy="66" r="11" className="ps-ring" />
          <rect x="18" y="92" width="44" height="2.4" fill="#fbe9becc" />
          <rect x="26" y="98" width="28" height="1.6" fill="#fbe9be66" />
        </svg>
      </motion.span>
    </span>
  );
}
