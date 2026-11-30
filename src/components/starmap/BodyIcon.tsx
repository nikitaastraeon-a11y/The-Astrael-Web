import { useId } from "react";
import { FIGURE_BY_ID, starColor } from "./skyData";

/** What an icon needs to draw itself. */
export type IconSpec =
  | { type: "planet"; name: string }
  | { type: "moon"; illumination: number; waxing: boolean }
  | { type: "star"; bv: number; mag: number }
  | { type: "constellation"; id: string; ra: number; dec: number }
  | { type: "node"; name: "Rahu" | "Ketu" }
  | { type: "angle"; short: string };

const D2R = Math.PI / 180;
const rgb = (c: [number, number, number]) => `rgb(${c.map(v => Math.round(v * 255)).join(",")})`;

// Base, highlight, shadow per body: painted spheres, not flat dots.
const PLANET_PAINT: Record<string, [string, string, string]> = {
  Sun: ["#ffd27a", "#fff6da", "#f08a2c"],
  Mercury: ["#a9a19a", "#ded7cf", "#4f4945"],
  Venus: ["#e9cf9e", "#fff3d6", "#9c7440"],
  Mars: ["#d0704a", "#f4b08a", "#6e2a18"],
  Jupiter: ["#d8b78f", "#f6e6cc", "#7c5a3c"],
  Saturn: ["#e2cb94", "#fbf0cf", "#8a6c38"],
  Uranus: ["#9fd9df", "#e0f7f8", "#3f7f8a"],
  Neptune: ["#5d7fe0", "#b8cbff", "#1f327c"],
  Pluto: ["#c9b29a", "#efe2d2", "#6b5848"],
};

function Planet({ name, uid }: { name: string; uid: string }) {
  const [base, hi, lo] = PLANET_PAINT[name] ?? PLANET_PAINT.Pluto;
  const r = name === "Saturn" ? 17 : name === "Sun" ? 20 : 22;
  const sphere = <>
    <defs>
      <radialGradient id={`p${uid}`} cx="36%" cy="32%" r="78%">
        <stop offset="0%" stopColor={hi} /><stop offset="45%" stopColor={base} /><stop offset="100%" stopColor={lo} />
      </radialGradient>
      <radialGradient id={`h${uid}`}><stop offset="60%" stopColor={hi} stopOpacity=".35" /><stop offset="100%" stopColor={hi} stopOpacity="0" /></radialGradient>
      <clipPath id={`c${uid}`}><circle cx="32" cy="32" r={r} /></clipPath>
    </defs>
  </>;
  if (name === "Sun") {
    return <>{sphere}
      <circle cx="32" cy="32" r="30" fill={`url(#h${uid})`} />
      {Array.from({ length: 16 }, (_, i) => {
        const a = (i / 16) * Math.PI * 2, r1 = 22, r2 = i % 2 ? 27 : 30;
        return <line key={i} x1={32 + Math.cos(a) * r1} y1={32 + Math.sin(a) * r1} x2={32 + Math.cos(a) * r2} y2={32 + Math.sin(a) * r2} stroke={hi} strokeOpacity=".55" strokeWidth="1.2" strokeLinecap="round" />;
      })}
      <circle cx="32" cy="32" r={r} fill={`url(#p${uid})`} />
    </>;
  }
  return <>{sphere}
    {name === "Saturn" && <ellipse cx="32" cy="33" rx="30" ry="8.5" fill="none" stroke="#e8d6a6" strokeOpacity=".55" strokeWidth="3.2" transform="rotate(-18 32 33)" />}
    <circle cx="32" cy="32" r={r} fill={`url(#p${uid})`} />
    <g clipPath={`url(#c${uid})`} fill="none" strokeLinecap="round">
      {name === "Jupiter" && <>
        {[-12, -6, 0, 5, 11, 16].map((y, i) => <path key={y} d={`M6,${32 + y} C20,${30 + y} 44,${34 + y} 58,${32 + y}`} stroke={i % 2 ? "#a0754e" : "#f2dfc0"} strokeOpacity=".6" strokeWidth={i % 2 ? 2.6 : 1.6} />)}
        <ellipse cx="40" cy="40" rx="4" ry="2.4" fill="#b85d3a" fillOpacity=".75" />
      </>}
      {name === "Saturn" && [-7, -2, 4, 9].map((y, i) => <path key={y} d={`M10,${32 + y} C22,${31 + y} 42,${33 + y} 54,${32 + y}`} stroke={i % 2 ? "#a9874c" : "#f8eccb"} strokeOpacity=".5" strokeWidth="1.6" />)}
      {name === "Mars" && <><path d="M14,22 C22,18 30,24 38,20 C44,18 48,24 52,22" stroke="#7d2f1a" strokeOpacity=".45" strokeWidth="3" /><ellipse cx="32" cy="13" rx="7" ry="2.4" fill="#fff" fillOpacity=".7" /></>}
      {name === "Venus" && [0, 1, 2].map(i => <path key={i} d={`M8,${22 + i * 9} C22,${16 + i * 10} 40,${30 + i * 8} 58,${20 + i * 10}`} stroke="#fff6e0" strokeOpacity=".35" strokeWidth="3" />)}
      {name === "Mercury" && [[24, 26, 3.5], [38, 22, 2.5], [34, 40, 4], [22, 40, 2], [44, 34, 2.2]].map(([x, y, rr]) => <circle key={`${x}${y}`} cx={x} cy={y} r={rr} fill="#5d5650" fillOpacity=".35" />)}
      {name === "Neptune" && <ellipse cx="26" cy="36" rx="4.5" ry="2.6" fill="#1a2a6a" fillOpacity=".6" />}
      {(name === "Uranus" || name === "Neptune") && <path d="M8,26 C24,24 40,28 56,26" stroke="#ffffff" strokeOpacity=".22" strokeWidth="2" />}
    </g>
    {name === "Saturn" && <g transform="rotate(-18 32 33)">
      <clipPath id={`rf${uid}`}><rect x="0" y="33" width="64" height="31" /></clipPath>
      <ellipse cx="32" cy="33" rx="30" ry="8.5" fill="none" stroke="#efdcab" strokeOpacity=".9" strokeWidth="3.2" clipPath={`url(#rf${uid})`} />
    </g>}
  </>;
}

function Moon({ illumination, waxing, uid }: { illumination: number; waxing: boolean; uid: string }) {
  const r = 22, k = 1 - 2 * illumination, rx = Math.abs(k) * r;
  // Lit limb on the right while waxing (northern-hemisphere view), mirrored while waning.
  const lit = `M32,${32 - r} A${r},${r} 0 0 1 32,${32 + r} A${rx},${r} 0 0 ${k > 0 ? 0 : 1} 32,${32 - r} Z`;
  return <>
    <defs>
      <radialGradient id={`m${uid}`} cx="40%" cy="36%" r="75%"><stop offset="0%" stopColor="#fbf8f0" /><stop offset="70%" stopColor="#ddd8cc" /><stop offset="100%" stopColor="#a9a397" /></radialGradient>
      <clipPath id={`mc${uid}`}><path d={lit} transform={waxing ? undefined : "translate(64 0) scale(-1 1)"} /></clipPath>
    </defs>
    <circle cx="32" cy="32" r="28" fill="#cfd8ea" fillOpacity={0.08 + 0.12 * illumination} />
    <circle cx="32" cy="32" r={r} fill="#1a2236" />
    <circle cx="32" cy="32" r={r} fill="#c9cdd6" fillOpacity=".06" />
    <g clipPath={`url(#mc${uid})`}>
      <circle cx="32" cy="32" r={r} fill={`url(#m${uid})`} />
      {[[25, 24, 6, 4.5], [38, 22, 4, 3], [34, 34, 7, 5], [24, 38, 3.5, 3], [42, 40, 3, 2.4]].map(([x, y, a, b]) => <ellipse key={`${x}${y}`} cx={x} cy={y} rx={a} ry={b} fill="#8f8a80" fillOpacity=".28" />)}
    </g>
  </>;
}

function Star({ bv, mag, uid }: { bv: number; mag: number; uid: string }) {
  const c = rgb(starColor(bv));
  const len = Math.max(14, Math.min(29, 24 - mag * 3));
  return <>
    <defs>
      <radialGradient id={`s${uid}`}><stop offset="0%" stopColor="#fff" /><stop offset="18%" stopColor={c} /><stop offset="100%" stopColor={c} stopOpacity="0" /></radialGradient>
      <linearGradient id={`sx${uid}`}><stop offset="0%" stopColor={c} stopOpacity="0" /><stop offset="50%" stopColor="#fff" /><stop offset="100%" stopColor={c} stopOpacity="0" /></linearGradient>
      <linearGradient id={`sy${uid}`} x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor={c} stopOpacity="0" /><stop offset="50%" stopColor="#fff" /><stop offset="100%" stopColor={c} stopOpacity="0" /></linearGradient>
    </defs>
    <circle cx="32" cy="32" r="20" fill={`url(#s${uid})`} opacity=".85" />
    <rect x={32 - len} y="31.2" width={len * 2} height="1.6" rx=".8" fill={`url(#sx${uid})`} />
    <rect x="31.2" y={32 - len} width="1.6" height={len * 2} rx=".8" fill={`url(#sy${uid})`} />
    <g transform="rotate(45 32 32)" opacity=".45">
      <rect x={32 - len * 0.45} y="31.5" width={len * 0.9} height="1" fill={`url(#sx${uid})`} />
      <rect x="31.5" y={32 - len * 0.45} width="1" height={len * 0.9} fill={`url(#sy${uid})`} />
    </g>
    <circle cx="32" cy="32" r="2.6" fill="#fff" />
  </>;
}

function Constellation({ id, ra, dec }: { id: string; ra: number; dec: number }) {
  const lines = FIGURE_BY_ID[id] ?? [];
  // Gnomonic projection around the label point, east to the left, fitted to the icon.
  const a0 = ra * D2R, d0 = dec * D2R;
  const proj = ([r, d]: [number, number]) => {
    const a = r * D2R, dd = d * D2R;
    const cosc = Math.sin(d0) * Math.sin(dd) + Math.cos(d0) * Math.cos(dd) * Math.cos(a - a0);
    return [-(Math.cos(dd) * Math.sin(a - a0)) / cosc, -(Math.cos(d0) * Math.sin(dd) - Math.sin(d0) * Math.cos(dd) * Math.cos(a - a0)) / cosc];
  };
  const pts = lines.map(l => l.map(proj));
  const flat = pts.flat();
  if (!flat.length) return <circle cx="32" cy="32" r="3" fill="#8cc3db" />;
  const xs = flat.map(p => p[0]), ys = flat.map(p => p[1]);
  const minX = Math.min(...xs), maxX = Math.max(...xs), minY = Math.min(...ys), maxY = Math.max(...ys);
  const s = 48 / Math.max(maxX - minX, maxY - minY, 1e-6);
  const ox = 32 - ((minX + maxX) / 2) * s, oy = 32 - ((minY + maxY) / 2) * s;
  const P = (p: number[]) => [p[0] * s + ox, p[1] * s + oy];
  const seen = new Set<string>();
  return <>
    {pts.map((l, i) => <polyline key={i} points={l.map(p => P(p).join(",")).join(" ")} fill="none" stroke="#8cc3db" strokeOpacity=".7" strokeWidth="1.2" strokeLinejoin="round" strokeLinecap="round" />)}
    {flat.map(p => {
      const [x, y] = P(p), key = `${x.toFixed(1)},${y.toFixed(1)}`;
      if (seen.has(key)) return null;
      seen.add(key);
      return <circle key={key} cx={x} cy={y} r="1.9" fill="#f4f6fb" />;
    })}
  </>;
}

/** A small illustrated portrait of any object on the map. */
export default function BodyIcon({ spec, size = 56 }: { spec: IconSpec; size?: number }) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  return (
    <svg className="sm3d-icon" width={size} height={size} viewBox="0 0 64 64" aria-hidden="true" overflow="visible">
      {spec.type === "planet" && <Planet name={spec.name} uid={uid} />}
      {spec.type === "moon" && <Moon illumination={spec.illumination} waxing={spec.waxing} uid={uid} />}
      {spec.type === "star" && <Star bv={spec.bv} mag={spec.mag} uid={uid} />}
      {spec.type === "constellation" && <Constellation id={spec.id} ra={spec.ra} dec={spec.dec} />}
      {spec.type === "node" && <>
        <circle cx="32" cy="32" r="22" fill="none" stroke="#e2a578" strokeOpacity=".7" strokeWidth="1.4" />
        <text x="32" y="41" textAnchor="middle" fontSize="26" fill="#e2a578">{spec.name === "Rahu" ? "☊" : "☋"}</text>
      </>}
      {spec.type === "angle" && <>
        <rect x="17" y="17" width="30" height="30" transform="rotate(45 32 32)" fill="none" stroke="#e2a578" strokeOpacity=".8" strokeWidth="1.4" />
        <text x="32" y="36.5" textAnchor="middle" fontSize="12" fontWeight="700" letterSpacing="1" fill="#e2a578">{spec.short}</text>
      </>}
    </svg>
  );
}
