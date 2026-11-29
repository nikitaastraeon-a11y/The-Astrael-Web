import { useId, type CSSProperties } from "react";
import Grain from "./Grain";

// The Astrael day sky: soft blue, grainy drifting clouds and pink birds in flight.
// Ported from The Astrael/grainy-cloud.html and grainy-bird.html.

const CLOUDS = [
  { top: "18%", size: "clamp(180px, 26vw, 420px)", duration: "85s", delay: "-23s", opacity: .65, rest: "20%" },
  { top: "40%", size: "clamp(220px, 34vw, 540px)", duration: "70s", delay: "-52s", opacity: .8, rest: "78%" },
  { top: "72%", size: "clamp(260px, 42vw, 680px)", duration: "58s", delay: "-25s", opacity: .9, rest: "42%" },
  { top: "92%", size: "clamp(200px, 30vw, 460px)", duration: "78s", delay: "-65s", opacity: .75, rest: "86%" },
];
const BIRDS = [
  { size: "clamp(70px, 9vw, 130px)", lane: "8%", travel: "30s", start: "-11s", beat: "1.35s", phase: "-.5s", opacity: 1, restX: "70%", restY: "30%" },
  { size: "clamp(55px, 7vw, 100px)", lane: "34%", travel: "34s", start: "-23s", beat: "1.05s", phase: "-.3s", opacity: .8, restX: "84%", restY: "55%" },
  { size: "clamp(60px, 8vw, 115px)", lane: "58%", travel: "28s", start: "-4s", beat: "1.2s", phase: "-.8s", opacity: .9, restX: "58%", restY: "68%" },
];

function Bird({ ids }: { ids: Record<string, string> }) {
  return (
    <svg className="al-bird" viewBox="0 0 900 700">
      <path className="wing-far" filter={`url(#${ids.soft})`} fill={`url(#${ids.farWing})`} d="M455 376 C487 298 539 241 627 194 C660 176 695 162 719 162 C699 186 668 211 641 235 C674 216 702 204 711 210 C692 235 662 255 638 276 C658 263 677 257 684 263 C656 299 619 325 588 352 C554 383 512 400 476 403 Z" />
      <path className="tail" filter={`url(#${ids.soft})`} fill={`url(#${ids.wing})`} d="M398 393 C356 395 301 416 240 464 L291 457 L280 480 C322 471 366 451 413 423 Z" />
      <path filter={`url(#${ids.soft})`} fill={`url(#${ids.body})`} d="M361 404 C408 377 456 353 509 350 C537 349 550 326 578 324 C603 321 625 335 625 351 C625 371 607 383 584 382 C562 381 547 403 522 416 C470 444 410 439 361 404 Z" />
      <path className="wing-near" filter={`url(#${ids.soft})`} fill={`url(#${ids.wing})`} d="M474 394 C438 371 406 331 368 287 C322 233 267 202 190 186 C180 184 176 189 184 198 C213 229 248 254 279 282 C239 259 205 246 192 248 C190 257 227 293 260 319 C229 302 208 295 203 301 C208 317 241 348 275 368 C249 357 232 355 230 362 C258 395 302 415 339 426 C394 444 446 431 474 394 Z" />
      <path d="M580 346 C588 337 600 339 606 344" fill="none" stroke="#ffffff" strokeOpacity=".55" strokeWidth="4" strokeLinecap="round" />
      <path fill="#9e496b" d="M622 346 L649 355 L622 360 Z" />
      <circle cx="603" cy="348" r="3.5" fill="#552c4a" />
      <circle cx="604" cy="347" r="1" fill="#fff0f5" />
    </svg>
  );
}

export default function DaySky({ birds = 3, clouds = 4 }: { birds?: number; clouds?: number }) {
  const u = useId().replace(/[^a-zA-Z0-9]/g, "");
  const ids = { cloudLight: "cl" + u, puff: "pf" + u, softness: "cs" + u, shape: "sh" + u, wing: "wg" + u, farWing: "fw" + u, body: "bd" + u, soft: "sf" + u };
  return (
    <div className="al-sky al-day" aria-hidden="true">
      <svg className="al-sky-defs">
        <defs>
          <linearGradient id={ids.cloudLight} x1="0" y1="0" x2=".25" y2="1">
            <stop offset="0" stopColor="#fffef9" /><stop offset=".48" stopColor="#f5f8f7" /><stop offset=".78" stopColor="#deebf1" /><stop offset="1" stopColor="#b3cddd" />
          </linearGradient>
          <radialGradient id={ids.puff} cx=".38" cy=".25" r=".7"><stop stopColor="#fffefb" stopOpacity=".92" /><stop offset="1" stopColor="#fffefb" stopOpacity="0" /></radialGradient>
          <filter id={ids.softness} x="-20%" y="-25%" width="140%" height="150%">
            <feTurbulence type="fractalNoise" baseFrequency=".016" numOctaves={3} seed="8" result="edge" />
            <feDisplacementMap in="SourceGraphic" in2="edge" scale="19" xChannelSelector="R" yChannelSelector="G" />
            <feGaussianBlur stdDeviation="3.8" />
          </filter>
          <linearGradient id={ids.wing} x1="0" y1="0" x2=".5" y2="1"><stop stopColor="#ffe5ef" /><stop offset=".5" stopColor="#f397bc" /><stop offset="1" stopColor="#ac3c76" /></linearGradient>
          <linearGradient id={ids.farWing} x1="0" y1="0" x2="1" y2="1"><stop stopColor="#f6aecb" /><stop offset="1" stopColor="#97396f" /></linearGradient>
          <radialGradient id={ids.body} cx=".65" cy=".25" r=".85"><stop stopColor="#fff0f5" /><stop offset=".5" stopColor="#ef8bb6" /><stop offset="1" stopColor="#ae417c" /></radialGradient>
          <filter id={ids.soft} x="-15%" y="-15%" width="130%" height="130%">
            <feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves={3} seed="14" result="edge" />
            <feDisplacementMap in="SourceGraphic" in2="edge" scale="5" xChannelSelector="R" yChannelSelector="G" />
            <feGaussianBlur stdDeviation="3.8" result="soft-bird" />
            <feTurbulence type="fractalNoise" baseFrequency=".7" numOctaves={3} seed="31" result="speckles" />
            <feColorMatrix in="speckles" type="saturate" values="0" />
            <feComponentTransfer>
              <feFuncR type="linear" slope="3.2" intercept="-1.1" /><feFuncG type="linear" slope="3.2" intercept="-1.1" /><feFuncB type="linear" slope="3.2" intercept="-1.1" />
            </feComponentTransfer>
            <feComposite in2="soft-bird" operator="in" result="clipped-grain" />
            <feBlend in="soft-bird" in2="clipped-grain" mode="soft-light" />
          </filter>
          <g id={ids.shape} filter={`url(#${ids.softness})`}>
            <path fill={`url(#${ids.cloudLight})`} d="M213 467 C157 467 137 436 149 407 C158 384 181 372 211 376 C195 330 232 291 280 299 C271 248 309 210 355 218 C374 147 480 130 526 197 C576 169 639 207 640 261 C691 245 741 285 737 329 C782 321 823 351 817 392 C861 402 873 440 845 459 C817 482 759 480 705 480 L295 480 C258 480 232 477 213 467 Z" />
            <ellipse cx="432" cy="262" rx="112" ry="104" fill={`url(#${ids.puff})`} />
            <ellipse cx="566" cy="300" rx="90" ry="97" fill={`url(#${ids.puff})`} />
            <ellipse cx="307" cy="365" rx="92" ry="71" fill={`url(#${ids.puff})`} />
            <ellipse cx="683" cy="376" rx="80" ry="69" fill={`url(#${ids.puff})`} />
          </g>
        </defs>
      </svg>
      {CLOUDS.slice(0, clouds).map((c, i) => (
        <svg key={i} className="al-cloud" viewBox="0 0 1000 680"
          style={{ "--top": c.top, "--size": c.size, "--duration": c.duration, "--delay": c.delay, "--opacity": c.opacity, "--rest": c.rest } as CSSProperties}>
          <use href={`#${ids.shape}`} />
        </svg>
      ))}
      {BIRDS.slice(0, birds).map((b, i) => (
        <div key={i} className="al-flyer"
          style={{ "--size": b.size, "--lane": b.lane, "--travel": b.travel, "--start": b.start, "--beat": b.beat, "--phase": b.phase, "--opacity": b.opacity, "--rest-x": b.restX, "--rest-y": b.restY } as CSSProperties}>
          <div className="al-heading"><Bird ids={ids} /></div>
        </div>
      ))}
      <Grain opacity={0.25} seed={22} />
    </div>
  );
}
