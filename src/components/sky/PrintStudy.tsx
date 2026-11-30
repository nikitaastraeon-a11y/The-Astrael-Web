import { useId } from "react";
import Grain from "./Grain";

export type PrintKind = "tide" | "frond" | "sun";
const paper = { tide: "#324a58", frond: "#244f75", sun: "#b46b59" };

function Tide() {
  return <>
    <circle cx="146" cy="76" r="26" fill="#f5d6b6" />
    <path d="M-8 155 Q84 143 135 147 T268 139 Q328 113 409 120 V210 H-8Z" fill="#65767b" />
    <path d="M-8 162 Q99 153 194 157 T408 146 V275 H-8Z" fill="#203d4c" />
    <g className="print-ripples" strokeLinecap="round">
      {Array.from({ length: 130 }, (_, i) => {
        const depth = ((i * 47) % 108);
        const x = 146 + Math.sin(i * 75.3) * (8 + depth * .64);
        const y = 161 + depth;
        const width = 2 + (i % 8) * (depth / 95 + .3);
        return <path key={i} d={`M${x} ${y} q${width / 2} -1 ${width} 0`} stroke={i % 3 ? "#c3afa0" : "#e8c29b"} opacity={.25 + (i % 6) / 12} />;
      })}
    </g>
  </>;
}

function Frond() {
  return <>{[[42, 291, -28, 1.3], [122, 282, -7, 1.14], [207, 292, 29, 1.42], [320, 276, 41, .83]].map(([x,y,angle,scale], i) =>
    <g key={x} transform={`translate(${x} ${y}) rotate(${angle}) scale(${scale})`}>
      <g className="print-stem" style={{ animationDelay: `-${i * 3}s` }} fill="#c4d7ca">
        <path d="M0 0 Q-9 -96 14 -193" stroke="#c4d7ca" strokeWidth="1.5" fill="none" />
        {Array.from({ length: 16 }, (_, j) => {
          const t = j / 16, stemX = -18 * (1-t)*t + 14*t*t;
          const length = 9 + 30 * Math.sin(Math.PI * (t + .09));
          return <g key={j} transform={`translate(${stemX} ${-j * 12})`}>
            <path d={`M0 0 Q-9 -18 -${length} -26 Q-19 -7 0 0Z`} />
            <path d={`M0 -3 Q13 -22 ${length * .84} -32 Q19 -12 0 -3Z`} />
          </g>;
        })}
      </g>
    </g>
  )}</>;
}

function Sun() {
  return <>
    <g className="print-sun"><circle cx="260" cy="114" r="56" fill="#ffc59a" opacity=".5" style={{filter:"blur(9px)"}} /><circle cx="260" cy="114" r="49" fill="#f9c99e" /></g>
    <path d="M-8 173 Q50 167 89 172 T182 164 Q249 143 294 150 T408 136 V278 H-8Z" fill="#ac7670" />
    <path d="M-8 189 Q40 188 85 178 T199 187 Q284 198 334 170 T408 165 V278 H-8Z" fill="#82636a" />
    <path d="M-8 199 Q57 185 121 203 T254 208 Q329 202 408 180 V278 H-8Z" fill="#624f5b" />
    <path d="M-8 225 Q59 202 145 224 T306 219 Q353 202 408 206 V278 H-8Z" fill="#493e4a" />
  </>;
}

export default function PrintStudy({kind}: {kind: PrintKind}) {
  const edge = useId().replace(/:/g, "");
  return <div className="print-study" style={{background:paper[kind]}} aria-hidden="true">
    <svg viewBox="0 0 400 270" preserveAspectRatio="xMidYMid slice">
      <defs><filter id={edge} x="-5%" y="-5%" width="110%" height="110%">
        <feTurbulence type="fractalNoise" baseFrequency=".074" numOctaves="2" seed="11" result="tooth" />
        <feDisplacementMap in="SourceGraphic" in2="tooth" scale="2.9" />
      </filter></defs>
      <g filter={`url(#${edge})`}>{kind === "tide" ? <Tide/> : kind === "frond" ? <Frond/> : <Sun/>}</g>
    </svg>
    <Grain opacity={.44} seed={34}/>
  </div>;
}
