import { useEffect, useRef, useState } from "react";
import { AnimatePresence, animate, motion, useInView, useReducedMotion } from "framer-motion";

/**
 * AstrologyExplainer: four short steps, each with a small line-drawn animation.
 *   1. What astrology is (the sky turns, then freezes at your birth minute)
 *   2. Western vs Vedic (two zodiac rings drift ~24° apart since 285 AD)
 *   3. Not tarot, not psychic (cards, intuition, calculation)
 *   4. What Vedic adds (the Moon walks the 27 nakshatras; the dasha chapters)
 * Then: we read both, so you don't have to choose.
 * Colours come from the theme (al-ex-svg classes in soft.css); one pink highlight per scene.
 */

const D2R = Math.PI / 180;
// Chart convention: 0° (Aries) on the left, longitude runs counter-clockwise.
const at = (cx: number, cy: number, lon: number, r: number): [number, number] =>
  [cx - r * Math.cos(lon * D2R), cy + r * Math.sin(lon * D2R)];

function sector(cx: number, cy: number, r0: number, r1: number, a0: number, a1: number) {
  const large = a1 - a0 > 180 ? 1 : 0;
  const [x0, y0] = at(cx, cy, a0, r1), [x1, y1] = at(cx, cy, a1, r1);
  const [x2, y2] = at(cx, cy, a1, r0), [x3, y3] = at(cx, cy, a0, r0);
  return `M${x0} ${y0}A${r1} ${r1} 0 ${large} 0 ${x1} ${y1}L${x2} ${y2}A${r0} ${r0} 0 ${large} 1 ${x3} ${y3}Z`;
}

function arc(cx: number, cy: number, r: number, a0: number, a1: number) {
  const [x0, y0] = at(cx, cy, a0, r), [x1, y1] = at(cx, cy, a1, r);
  return `M${x0} ${y0}A${r} ${r} 0 0 0 ${x1} ${y1}`;
}

// ︎ keeps the zodiac glyphs as text (not emoji) on phones.
const GLYPHS = ["♈", "♉", "♊", "♋", "♌", "♍", "♎", "♏", "♐", "♑", "♒", "♓"].map((g) => g + "︎");
const SIGNS = ["Aries", "Taurus", "Gemini", "Cancer", "Leo", "Virgo", "Libra", "Scorpio", "Sagittarius", "Capricorn", "Aquarius", "Pisces"];

/* 1 · The sky at your birth minute ------------------------------------------------ */
const PLANETS = [
  { lon: 28, r: 5.5, name: "Sun" }, { lon: 118, r: 4.5, name: "Moon" }, { lon: 52, r: 3 },
  { lon: 196, r: 3.5 }, { lon: 262, r: 4 }, { lon: 318, r: 3.5 },
];

function SceneSky({ still }: { still: boolean }) {
  const cx = 300, cy = 190;
  return (
    <>
    <svg viewBox="0 0 600 380" className="al-ex-svg" role="img" aria-label="The zodiac turns around you and stops at your birth minute">
      <g transform={`translate(${cx},${cy})`}>
        <motion.g initial={{ rotate: still ? 0 : 140 }} animate={{ rotate: 0 }}
          transition={{ duration: 3.2, ease: [0.2, 0.7, 0.2, 1] }}>
          <circle r={150} className="ln" />
          <circle r={118} className="ln" strokeDasharray="2 5" />
          {GLYPHS.map((g, i) => {
            const [x1, y1] = at(0, 0, i * 30, 140), [x2, y2] = at(0, 0, i * 30, 160);
            const [gx, gy] = at(0, 0, i * 30 + 15, 168);
            return (
              <g key={i}>
                <line x1={x1} y1={y1} x2={x2} y2={y2} className="ln" />
                <text x={gx} y={gy} className="t" textAnchor="middle" dominantBaseline="central">{g}</text>
              </g>
            );
          })}
          {PLANETS.map((p, i) => {
            const [x, y] = at(0, 0, p.lon, 133);
            return <circle key={i} cx={x} cy={y} r={p.r} className="dot" />;
          })}
        </motion.g>
      </g>
      {/* you, at the centre */}
      <circle cx={cx} cy={cy} r={30} className="ln" />
      <g transform={`translate(${cx},${cy + 8})`} className="ink" strokeWidth={1.6} strokeLinecap="round">
        <circle cx={0} cy={-22} r={4} className="dot" stroke="none" />
        <line x1={0} y1={-17} x2={0} y2={-4} /><line x1={0} y1={-13} x2={-6} y2={-8} />
        <line x1={0} y1={-13} x2={6} y2={-8} /><line x1={0} y1={-4} x2={-5} y2={6} /><line x1={0} y1={-4} x2={5} y2={6} />
      </g>
      {/* snapshot frame appears when the sky stops */}
      <motion.g initial={{ opacity: still ? 1 : 0 }} animate={{ opacity: 1 }} transition={{ delay: still ? 0 : 3, duration: 0.6 }}>
        {[[95, 15, 1, 1], [505, 15, -1, 1], [95, 365, 1, -1], [505, 365, -1, -1]].map(([x, y, sx, sy], i) => (
          <path key={i} d={`M${x} ${y + 22 * sy}V${y}H${x + 22 * sx}`} className="ink" strokeWidth={1.4} />
        ))}
      </motion.g>
    </svg>
    <motion.p className="al-ex-caption" initial={{ opacity: still ? 1 : 0 }} animate={{ opacity: 1 }}
      transition={{ delay: still ? 0 : 3, duration: 0.6 }}>
      The sky keeps turning. Your chart is the moment it held still for you.
    </motion.p>
    </>
  );
}

/* 2 · Western (seasons) and Vedic (stars) ------------------------------------------ */
const SUN = 40; // a Sun at 10° Taurus in the Western zodiac
const AYAN_NOW = 24;

function SceneZodiacs({ still }: { still: boolean }) {
  const cx = 300, cy = 190;
  const [ayan, setAyan] = useState(still ? AYAN_NOW : 0);
  useEffect(() => {
    if (still) return;
    const c = animate(0, AYAN_NOW, { duration: 4, delay: 1.2, ease: [0.4, 0, 0.2, 1], onUpdate: setAyan });
    return () => c.stop();
  }, [still]);
  const year = Math.round(285 + (ayan / AYAN_NOW) * (2026 - 285));
  const tSign = Math.floor(SUN / 30), sSign = Math.floor((SUN - ayan + 360) / 30) % 12;
  const [s1x, s1y] = at(cx, cy, SUN, 92), [s2x, s2y] = at(cx, cy, SUN, 178);
  const [sx, sy] = at(cx, cy, SUN, 136);
  const [lx, ly] = at(cx, cy, ayan / 2, 136);

  return (
    <>
      <svg viewBox="0 0 600 380" className="al-ex-svg" role="img" aria-label="The Western and Vedic zodiacs have drifted about 24 degrees apart">
        {/* Western ring: signs start at the spring equinox */}
        <path d={sector(cx, cy, 142, 176, tSign * 30, tSign * 30 + 30)} className="wash" />
        <circle cx={cx} cy={cy} r={142} className="ln" /><circle cx={cx} cy={cy} r={176} className="ink" strokeWidth={1.1} />
        {GLYPHS.map((g, i) => {
          const [a, b] = at(cx, cy, i * 30, 142), [c, d] = at(cx, cy, i * 30, 176);
          const [gx, gy] = at(cx, cy, i * 30 + 15, 159);
          return (
            <g key={"t" + i}>
              <line x1={a} y1={b} x2={c} y2={d} className={i === 0 ? "ink" : "ln"} strokeWidth={i === 0 ? 1.6 : 1} />
              <text x={gx} y={gy} className="t t-ink" textAnchor="middle" dominantBaseline="central">{g}</text>
            </g>
          );
        })}
        {/* Vedic ring: signs follow the stars, slipping back over the centuries */}
        <path d={sector(cx, cy, 98, 130, sSign * 30 + ayan, sSign * 30 + ayan + 30)} className="wash" />
        <circle cx={cx} cy={cy} r={98} className="ln" /><circle cx={cx} cy={cy} r={130} className="ln" strokeDasharray="3 4" />
        {GLYPHS.map((g, i) => {
          const lon = i * 30 + ayan;
          const [a, b] = at(cx, cy, lon, 98), [c, d] = at(cx, cy, lon, 130);
          const [gx, gy] = at(cx, cy, lon + 15, 114);
          return (
            <g key={"s" + i}>
              <line x1={a} y1={b} x2={c} y2={d} className={i === 0 ? "ink" : "ln"} strokeWidth={i === 0 ? 1.6 : 1} />
              <text x={gx} y={gy} className="t" textAnchor="middle" dominantBaseline="central">{g}</text>
            </g>
          );
        })}
        {/* the gap between the two Aries starting points */}
        {ayan > 1 && <path d={arc(cx, cy, 136, 0, ayan)} className="acc" strokeWidth={3} strokeLinecap="round" />}
        {ayan > 6 && <text x={lx - 26} y={ly} className="t t-acc" textAnchor="end" dominantBaseline="central">{Math.round(ayan)}°</text>}
        {/* your Sun */}
        <line x1={s1x} y1={s1y} x2={s2x} y2={s2y} className="ink" strokeDasharray="2 3" />
        <circle cx={sx} cy={sy} r={7} className="sun" /><circle cx={sx} cy={sy} r={2} className="dot" />
        {/* centre readout */}
        <text x={cx} y={cy - 12} className="t-big" textAnchor="middle">{year < 2026 ? `${year} AD` : "Today"}</text>
        <text x={cx} y={cy + 16} className="t" textAnchor="middle">{ayan < 1 ? "rings aligned" : `${Math.round(ayan)}° apart`}</text>
      </svg>
      <dl className="al-ex-read">
        <div><dt>Outer ring · Western</dt><dd>Your Sun in <b>{SIGNS[tSign]}</b></dd></div>
        <div><dt>Inner ring · Vedic</dt><dd>Your Sun in <b>{SIGNS[sSign]}</b></dd></div>
      </dl>
    </>
  );
}

/* 3 · Not tarot, not psychic -------------------------------------------------------- */
function SceneOthers({ still }: { still: boolean }) {
  const loop = still ? { duration: 0 } : { duration: 2.4, repeat: Infinity, repeatDelay: 0.6 };
  return (
    <ul className="al-ex-trio">
      <li>
        <svg viewBox="0 0 120 110" className="al-ex-svg" aria-hidden="true">
          {[-16, 0, 16].map((rot, i) => (
            <motion.g key={i} style={{ originX: "60px", originY: "100px" }}
              initial={{ rotate: still ? rot : 0 }} animate={{ rotate: rot }}
              transition={{ duration: 0.9, delay: still ? 0 : 0.2 + i * 0.12 }}>
              <rect x={42} y={22} width={36} height={58} rx={3} className="card" strokeWidth={1.2} />
              {i === 1 && <path d="M60 41l3 7 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z" className="dot" />}
            </motion.g>
          ))}
        </svg>
        <span className="al-label">The moment</span>
        <h4>Tarot</h4>
        <p>Cards drawn for the question you bring today.</p>
      </li>
      <li>
        <svg viewBox="0 0 120 110" className="al-ex-svg" aria-hidden="true">
          {[0, 1, 2].map((i) => (
            <motion.circle key={i} cx={60} cy={40} className="ln" strokeWidth={1.2}
              initial={{ r: still ? 18 + i * 12 : 10, opacity: still ? 0.5 : 0.9 }}
              animate={{ r: 18 + i * 12 + (still ? 0 : 10), opacity: still ? 0.5 : 0 }}
              transition={{ ...loop, delay: still ? 0 : i * 0.7 }} />
          ))}
          <circle cx={60} cy={40} r={9} className="dot" />
          <path d="M40 92c0-14 9-22 20-22s20 8 20 22" className="ink" strokeWidth={1.5} />
        </svg>
        <span className="al-label">The reader</span>
        <h4>Psychic reading</h4>
        <p>One person’s intuition, in that moment.</p>
      </li>
      <li className="is-ours">
        <svg viewBox="0 0 120 110" className="al-ex-svg" aria-hidden="true">
          <motion.circle cx={60} cy={52} r={40} className="ink" strokeWidth={1.3}
            initial={{ pathLength: still ? 1 : 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.4 }} />
          <circle cx={60} cy={52} r={26} className="ln" />
          {Array.from({ length: 12 }, (_, i) => {
            const [a, b] = at(60, 52, i * 30, 26), [c, d] = at(60, 52, i * 30, 40);
            return <line key={i} x1={a} y1={b} x2={c} y2={d} className="ln" />;
          })}
          {[30, 118, 200, 290].map((lon, i) => {
            const [x, y] = at(60, 52, lon, 33);
            return <motion.circle key={i} cx={x} cy={y} r={3} className="dot"
              initial={{ opacity: still ? 1 : 0 }} animate={{ opacity: 1 }} transition={{ delay: still ? 0 : 1.2 + i * 0.2 }} />;
          })}
        </svg>
        <span className="al-label">The sky</span>
        <h4>Astrology</h4>
        <p>Calculated from your birth details. Same details, same chart, every time.</p>
      </li>
    </ul>
  );
}

/* 4 · Nakshatras and dashas ------------------------------------------------------------ */
const NAKSHATRAS = ["Ashwini", "Bharani", "Krittika", "Rohini", "Mrigashira", "Ardra", "Punarvasu", "Pushya", "Ashlesha",
  "Magha", "Purva Phalguni", "Uttara Phalguni", "Hasta", "Chitra", "Swati", "Vishakha", "Anuradha", "Jyeshtha",
  "Mula", "Purva Ashadha", "Uttara Ashadha", "Shravana", "Dhanishta", "Shatabhisha", "Purva Bhadrapada", "Uttara Bhadrapada", "Revati"];
const DASHAS: [string, number][] = [["Ketu", 7], ["Venus", 20], ["Sun", 6], ["Moon", 10], ["Mars", 7], ["Rahu", 18], ["Jupiter", 16], ["Saturn", 19], ["Mercury", 17]];
const NAK = 360 / 27;

function SceneNakshatras({ still }: { still: boolean }) {
  const cx = 300, cy = 150;
  const [moon, setMoon] = useState(still ? 47 : 0);
  useEffect(() => {
    if (still) return;
    const c = animate(0, 360, { duration: 54, ease: "linear", repeat: Infinity, onUpdate: setMoon });
    return () => c.stop();
  }, [still]);
  const n = Math.floor(moon / NAK) % 27;
  const [mx, my] = at(cx, cy, moon, 116);

  // dasha bar: the Moon's place in its nakshatra sets where life's chapters begin
  const x0 = 60, w = 480, years = (moon / 360) * 120;
  let acc = 0;
  return (
    <svg viewBox="0 0 600 380" className="al-ex-svg" role="img" aria-label="The Moon moves through the 27 nakshatras; the dasha periods lay out the chapters of a life">
      {Array.from({ length: 27 }, (_, i) => (
        <path key={i} d={sector(cx, cy, 100, 132, i * NAK, (i + 1) * NAK)} className={i === n ? "acc-wash" : "ln"} />
      ))}
      <circle cx={mx} cy={my} r={7} className="dot" />
      <circle cx={mx - 3} cy={my - 2} r={6} className="moon-cut" />
      <text x={cx} y={cy - 6} className="t-big" textAnchor="middle">{NAKSHATRAS[n]}</text>
      <text x={cx} y={cy + 20} className="t" textAnchor="middle">nakshatra {n + 1} of 27</text>

      <text x={x0} y={318} className="t-gold">Your chapters · dasha</text>
      {DASHAS.map(([name, yrs]) => {
        const x = x0 + (acc / 120) * w, ww = (yrs / 120) * w;
        const on = years >= acc && years < acc + yrs;
        acc += yrs;
        return (
          <g key={name}>
            <rect x={x} y={330} width={ww - 2} height={12} className={on ? "bar-on" : "bar"} />
            {ww > 34 && <text x={x + 2} y={364} className={on ? "t t-small t-ink" : "t t-small"}>{name}</text>}
          </g>
        );
      })}
      <line x1={x0 + (years / 120) * w} y1={324} x2={x0 + (years / 120) * w} y2={348} className="ink" strokeWidth={1.6} />
    </svg>
  );
}

/* Copy ------------------------------------------------------------------------------- */
const STEPS = [
  {
    tab: "What astrology is",
    title: "A photograph of the sky you were born under.",
    text: "Astrology reads where the Sun, Moon and planets stood at the minute you were born, seen from the place you arrived. That snapshot is your birth chart, and it stays yours for life.",
  },
  {
    tab: "Western and Vedic",
    title: "Same planets, two ways to measure the sky.",
    text: "Western astrology ties the signs to the seasons. Vedic astrology ties them to the stars. Since around 285 AD the two have slowly slid about 24° apart, which is why your Vedic sign is often one sign earlier.",
  },
  {
    tab: "Not tarot or psychic",
    title: "It starts with a calculation, not a guess.",
    text: "Tarot and psychic readings speak to the moment and the reader. Astrology starts from the real sky, so anyone can check the chart. The interpretation is where a person comes in.",
  },
  {
    tab: "What Vedic adds",
    title: "Finer detail, and a sense of timing.",
    text: "Vedic astrology splits the sky into 27 nakshatras, the Moon’s mansions, so your Moon tells a much finer story than its sign. Its dasha system lays your life out in chapters, with dates, so you can see what is active now.",
  },
];

export default function AstrologyExplainer() {
  const reduce = !!useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { amount: 0.4 });
  const [step, setStep] = useState(0);
  const [touched, setTouched] = useState(false);

  // Walk through the steps on its own until the visitor picks one.
  useEffect(() => {
    if (reduce || touched || !inView) return;
    const id = setTimeout(() => setStep((s) => (s + 1) % STEPS.length), 9000);
    return () => clearTimeout(id);
  }, [step, reduce, touched, inView]);

  const pick = (i: number) => { setTouched(true); setStep(i); };
  const still = reduce;
  const s = STEPS[step];

  return (
    <div className="al-explain" ref={ref}>
      <div className="al-tabs al-explain-tabs" role="tablist" aria-label="Astrology, step by step">
        {STEPS.map((st, i) => (
          <button key={st.tab} type="button" role="tab" id={`al-ex-tab-${i}`} aria-controls="al-ex-panel"
            aria-selected={i === step} className="al-tab" onClick={() => pick(i)}>
            <span className="al-num">{String(i + 1).padStart(2, "0")}</span> {st.tab}
          </button>
        ))}
      </div>

      <div className="al-explain-body" role="tabpanel" id="al-ex-panel" aria-labelledby={`al-ex-tab-${step}`}>
        <figure className="al-explain-stage">
          {inView || still ? (
            <div key={step} className="al-explain-scene">
              {step === 0 && <SceneSky still={still} />}
              {step === 1 && <SceneZodiacs still={still} />}
              {step === 2 && <SceneOthers still={still} />}
              {step === 3 && <SceneNakshatras still={still} />}
            </div>
          ) : <div className="al-explain-scene" />}
        </figure>

        <AnimatePresence mode="wait">
          <motion.div key={step} className="al-explain-copy"
            initial={still ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.3 }}>
            <p className="al-label">Step {step + 1} of {STEPS.length}</p>
            <h3>{s.title}</h3>
            <p>{s.text}</p>
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="al-both">
        <div>
          <p className="al-label">You don’t have to choose</p>
          <h3>We read both, in every report.</h3>
        </div>
        <div>
          <h4>Western</h4>
          <p>Your personality and inner life: how you think, love and express yourself.</p>
        </div>
        <div>
          <h4>Vedic</h4>
          <p>Your nakshatras and timing: which chapter you are in, and what it asks of you.</p>
        </div>
      </div>
    </div>
  );
}
