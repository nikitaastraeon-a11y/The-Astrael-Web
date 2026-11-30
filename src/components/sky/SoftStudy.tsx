import { useId, type CSSProperties } from "react";
import Grain from "./Grain";
import { STAR_PATH } from "./Star";

// Soft motion studies for the design library. Same hand as the sky art: nothing has a
// crisp vector edge. Every shape is pushed through a displaced, blurred "deckle" filter,
// moves on slow uneven timings, and sits under film grain.

export type SoftKind = "ribbon" | "ribbons-pair" | "orbs" | "veil" | "low-sun" | "fog" | "soft-stars" | "ink" | "light-leak";

const ground: Record<SoftKind, string> = {
  ribbon: "#1f2f55",
  "ribbons-pair": "#d9cdbf",
  orbs: "#2f3a2c",
  veil: "#14213d",
  "low-sun": "#4a3a5f",
  fog: "#3c5062",
  "soft-stars": "#101a33",
  ink: "#efe6d8",
  "light-leak": "#1d1a2b",
};

const v = (o: Record<string, string | number>) => o as CSSProperties;

function Ribbon({ f }: { f: string }) {
  return <svg viewBox="0 0 400 270" preserveAspectRatio="xMidYMid slice">
    <g filter={`url(#${f})`}>
      <g className="soft-sway" style={v({ "--d": "11s" })}>
        <path d="M-30 210 C60 80 130 250 215 135 S350 40 440 110" fill="none" stroke="#e8b0bf" strokeWidth="30" strokeLinecap="round" opacity=".92" />
        <path d="M-30 222 C60 96 130 262 215 148 S350 54 440 124" fill="none" stroke="#9e496b" strokeWidth="14" strokeLinecap="round" opacity=".7" />
      </g>
      <g className="soft-sway" style={v({ "--d": "17s", animationDelay: "-6s" })}>
        <path d="M-30 90 C80 150 140 30 230 90 S340 190 440 150" fill="none" stroke="#fbe9be" strokeWidth="9" strokeLinecap="round" opacity=".55" />
      </g>
    </g>
  </svg>;
}

function RibbonsPair({ f }: { f: string }) {
  return <svg viewBox="0 0 400 270" preserveAspectRatio="xMidYMid slice">
    <g filter={`url(#${f})`}>
      {[["#b8c7d6", 0, 34], ["#d98c9c", 26, 24], ["#6d7fa0", 58, 18], ["#f1d9b5", 84, 12]].map(([c, dy, w], i) =>
        <g key={i} className="soft-sway" style={v({ "--d": `${9 + i * 3.3}s`, animationDelay: `-${i * 2.6}s` })}>
          <path d={`M-30 ${70 + +dy} C70 ${20 + +dy} 130 ${190 + +dy} 220 ${110 + +dy} S350 ${30 + +dy} 440 ${100 + +dy}`} fill="none" stroke={c as string} strokeWidth={w as number} strokeLinecap="round" opacity=".88" />
        </g>)}
    </g>
  </svg>;
}

const orbs = [
  { x: "28%", y: "48%", s: "46%", c: "#e6b96f", d: "19s", p: "0s" },
  { x: "62%", y: "36%", s: "34%", c: "#d98c9c", d: "23s", p: "-7s" },
  { x: "70%", y: "70%", s: "40%", c: "#9fb4a0", d: "29s", p: "-13s" },
];

function Orbs() {
  return <>{orbs.map((o, i) => <span key={i} className="soft-orb"
    style={v({ left: o.x, top: o.y, width: o.s, background: `radial-gradient(circle at 38% 34%, ${o.c} 0%, ${o.c}cc 46%, ${o.c}00 71%)`, "--d": o.d, animationDelay: o.p })} />)}</>;
}

function Veil() {
  return <>{[["12%", "#7e9fd1", "17s", "0s", 1], ["34%", "#c98aa8", "23s", "-9s", .8], ["58%", "#8fb4c4", "29s", "-4s", .7], ["76%", "#e8b0bf", "21s", "-15s", .6]].map(([x, c, d, p, o], i) =>
    <span key={i} className="soft-veil" style={v({ left: x as string, background: `linear-gradient(180deg, ${c}00 0%, ${c} 38%, ${c}00 100%)`, "--d": d as string, animationDelay: p as string, opacity: o as number })} />)}</>;
}

function LowSun() {
  return <>
    <span className="soft-sun" />
    <span className="soft-horizon" />
    <span className="soft-heat" />
  </>;
}

function Fog({ f }: { f: string }) {
  return <>
    <svg viewBox="0 0 400 270" preserveAspectRatio="xMidYMid slice" className="soft-fill">
      <g filter={`url(#${f})`}>
        <path d="M-10 150 Q70 100 150 130 T300 112 T410 130 V280 H-10Z" fill="#6c8294" />
        <path d="M-10 185 Q90 140 180 172 T330 158 T410 172 V280 H-10Z" fill="#41586a" />
        <path d="M-10 225 Q80 190 170 214 T410 208 V280 H-10Z" fill="#24384a" />
      </g>
    </svg>
    {[["34%", "26s", "0s"], ["54%", "34s", "-14s"], ["70%", "30s", "-6s"]].map(([y, d, p], i) =>
      <span key={i} className="soft-fogband" style={v({ top: y, "--d": d, animationDelay: p })} />)}
  </>;
}

function SoftStars() {
  const pts = [[18, 22, 34, "5.1s", "0s"], [44, 54, 52, "6.3s", "-2s"], [72, 28, 40, "4.6s", "-3.4s"], [84, 66, 26, "7s", "-1s"], [28, 76, 22, "5.8s", "-4.2s"], [58, 14, 16, "4.2s", "-.6s"]];
  return <>{pts.map(([x, y, s, d, p], i) =>
    <span key={i} className="soft-star" style={v({ left: `${x}%`, top: `${y}%`, width: s as number, height: s as number, "--d": d as string, animationDelay: p as string })}>
      <svg viewBox="220 60 760 760" className="halo"><path d={STAR_PATH} fill="#fbe9be" /></svg>
      <svg viewBox="220 60 760 760"><path d={STAR_PATH} fill="#fbe9be" /></svg>
    </span>)}</>;
}

function Ink({ f }: { f: string }) {
  return <svg viewBox="0 0 400 270" preserveAspectRatio="xMidYMid slice">
    <g filter={`url(#${f})`} style={{ mixBlendMode: "multiply" }}>
      <circle className="soft-bloom" style={v({ "--d": "16s" })} cx="150" cy="120" r="64" fill="#d98c9c" opacity=".75" />
      <circle className="soft-bloom" style={v({ "--d": "21s", animationDelay: "-8s" })} cx="236" cy="150" r="58" fill="#8fa6c6" opacity=".7" />
      <circle className="soft-bloom" style={v({ "--d": "26s", animationDelay: "-14s" })} cx="196" cy="92" r="40" fill="#e8c98a" opacity=".65" />
    </g>
  </svg>;
}

function LightLeak() {
  return <>
    <span className="soft-leak" style={v({ left: "-8%", background: "linear-gradient(100deg, #ff9a6a00, #ff9a6acc 40%, #e0507a99 70%, #e0507a00)", "--d": "14s" })} />
    <span className="soft-leak" style={v({ left: "42%", width: "34%", background: "linear-gradient(100deg, #ffd9a000, #ffd9a0aa 50%, #ffd9a000)", "--d": "19s", animationDelay: "-8s" })} />
  </>;
}

export default function SoftStudy({ kind }: { kind: SoftKind }) {
  const f = "deckle" + useId().replace(/[^a-zA-Z0-9]/g, "");
  return <div className="soft-study" data-kind={kind} style={{ background: ground[kind] }} aria-hidden="true">
    <svg className="soft-defs"><defs>
      <filter id={f} x="-10%" y="-10%" width="120%" height="120%">
        <feTurbulence type="fractalNoise" baseFrequency=".022" numOctaves="2" seed="7" result="n" />
        <feDisplacementMap in="SourceGraphic" in2="n" scale="14" result="d" />
        <feGaussianBlur in="d" stdDeviation="2.6" />
      </filter>
    </defs></svg>
    {kind === "ribbon" && <Ribbon f={f} />}
    {kind === "ribbons-pair" && <RibbonsPair f={f} />}
    {kind === "orbs" && <Orbs />}
    {kind === "veil" && <Veil />}
    {kind === "low-sun" && <LowSun />}
    {kind === "fog" && <Fog f={f} />}
    {kind === "soft-stars" && <SoftStars />}
    {kind === "ink" && <Ink f={f} />}
    {kind === "light-leak" && <LightLeak />}
    <Grain opacity={kind === "ink" || kind === "ribbons-pair" ? .5 : .4} seed={12 + kind.length} />
  </div>;
}
