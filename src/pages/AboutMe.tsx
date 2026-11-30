import { useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { Link } from "react-router-dom";
import { motion, useMotionValue, useMotionValueEvent, useScroll, useSpring, useTransform, type MotionValue } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";
import SkyDial from "@/components/about/SkyDial";
import NightSky from "@/components/sky/NightSky";
import TwilightSky from "@/components/sky/TwilightSky";
import ShootingStars from "@/components/sky/ShootingStars";
import Star from "@/components/sky/Star";
import "./About.css";

// About: the page is one day of sky. It opens on the visitor's own hour (SkyDial),
// passes through paper, a night of steps and a dawn for the name, and ends at dusk,
// just before the site's night footer.

/* ---------- 1. A sentence that lights up word by word as you read ---------- */
const MANIFESTO = "A single birth moment can become a reading, a map of the sky, or a print someone keeps for years. The Astrael is where those three meet.";

function Word({ word, i, n, progress }: { word: string; i: number; n: number; progress: MotionValue<number> }) {
  const opacity = useTransform(progress, [i / n, (i + 1) / n], [0.16, 1]);
  return <motion.span style={{ opacity }}>{word} </motion.span>;
}
function Manifesto() {
  const ref = useRef<HTMLParagraphElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 85%", "end 50%"] });
  const words = MANIFESTO.split(" ");
  return (
    <section className="ab-manifesto">
      <p ref={ref} aria-label={MANIFESTO}>
        <span aria-hidden="true">{words.map((w, i) => <Word key={i} word={w} i={i} n={words.length} progress={scrollYProgress} />)}</span>
      </p>
    </section>
  );
}

/* ---------- 2. The people: arched windows, each onto that person's sky ---------- */
const PEOPLE = [
  {
    name: "Nikita", role: "The astrologer", photo: "/about/sample-nikita.svg", sky: "dusk" as const,
    bio: "Nikita is the astrologer behind The Astrael. Her Vedic readings use the birth chart, planetary periods and lunar cycles to help people reflect on patterns in their lives.",
    looks: "Reads the chart", tags: ["Birth charts", "Planetary periods", "Lunar cycles"],
  },
  {
    name: "Rounak", role: "The builder", photo: "/about/sample-rounak.svg", sky: "night" as const,
    bio: "Rounak is the developer and data scientist behind The Astrael. He works on the tools that turn sky coordinates and chart data into maps, diagrams and personalized artwork.",
    looks: "Maps the stars", tags: ["Sky coordinates", "Star maps", "Personal artwork"],
  },
];

function PersonWindow({ p }: { p: (typeof PEOPLE)[number] }) {
  const [open, setOpen] = useState(false);
  const rx = useSpring(0, { stiffness: 140, damping: 16 }), ry = useSpring(0, { stiffness: 140, damping: 16 });
  const tilt = (e: PointerEvent<HTMLButtonElement>) => {
    if (e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    ry.set(((e.clientX - r.left) / r.width - .5) * 10);
    rx.set(-((e.clientY - r.top) / r.height - .5) * 10);
  };
  return (
    <motion.article className="ab-person" initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }} transition={{ duration: .8, ease: [.2, .7, .2, 1] }}>
      <motion.button type="button" className={"ab-window" + (open ? " is-open" : "")} style={{ rotateX: rx, rotateY: ry }}
        aria-pressed={open} aria-label={`${open ? "Show" : "Look through"} ${p.name}'s window`}
        onPointerMove={tilt} onPointerLeave={() => { rx.set(0); ry.set(0); }}
        onMouseEnter={() => setOpen(true)} onMouseLeave={() => setOpen(false)} onClick={() => setOpen(o => !o)}>
        <span className="ab-window-sky">
          {p.sky === "dusk" ? <TwilightSky variant="dusk" /> : <><NightSky trees={false} density={0.7} /><ShootingStars count={2} /></>}
        </span>
        <img src={p.photo} alt={`Sample portrait standing in for ${p.name}`} loading="lazy" />
        <span className="ab-window-note"><Star size={14} />{p.looks}</span>
      </motion.button>
      <p className="al-eyebrow">{p.role}</p>
      <h3>{p.name}</h3>
      <p>{p.bio}</p>
      <ul>{p.tags.map(t => <li key={t}>{t}</li>)}</ul>
    </motion.article>
  );
}

/* ---------- 3. From a moment to a keepsake: a constellation drawn by scrolling ---------- */
const STEPS = [
  { n: "I", title: "A moment", text: "You share a date, a time and a place of birth." },
  { n: "II", title: "The sky, computed", text: "Rounak's tools place every planet and star exactly where it stood." },
  { n: "III", title: "The chart, read", text: "Nikita reads it: planetary periods, lunar cycles, the patterns that return." },
  { n: "IV", title: "Something to keep", text: "It becomes a reading, a map of the sky, or a print for your wall." },
];
const POINTS = [[125, 170], [375, 70], [625, 190], [875, 80]];

function Journey() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 70%", "end 75%"] });
  const draw = useSpring(scrollYProgress, { stiffness: 80, damping: 22 });
  const [lit, setLit] = useState(0);
  useMotionValueEvent(draw, "change", v => setLit(Math.min(4, Math.floor(v * 3 + 1.05))));
  return (
    <section ref={ref} className="ab-journey">
      <NightSky trees={false} density={0.75} />
      <ShootingStars count={2} />
      <div className="ab-journey-inner">
        <p className="al-eyebrow"><Star size={12} />How it works</p>
        <h2>From a moment<br />to a keepsake.</h2>
        <svg className="ab-constellation" viewBox="0 0 1000 260" aria-hidden="true">
          <polyline points={POINTS.map(p => p.join(" ")).join(" ")} className="ab-line-ghost" />
          <motion.polyline points={POINTS.map(p => p.join(" ")).join(" ")} className="ab-line" style={{ pathLength: draw }} />
          {POINTS.map(([x, y], i) => (
            <g key={i} className={"ab-node" + (i < lit ? " is-lit" : "")} transform={`translate(${x} ${y})`}>
              <circle r="22" className="ab-node-halo" />
              <circle r="4.5" />
            </g>
          ))}
        </svg>
        <ol className="ab-steps">
          {STEPS.map((s, i) => (
            <li key={s.n} className={i < lit ? "is-lit" : ""}>
              <span className="ab-step-star"><Star size={18} /></span>
              <small>{s.n}</small>
              <h3>{s.title}</h3>
              <p>{s.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/* ---------- 4. The name: a star rising over the dawn ---------- */
function NameStar() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "center 45%"] });
  const rise = useTransform(scrollYProgress, [0, 1], ["70%", "0%"]);
  const spin = useTransform(scrollYProgress, [0, 1], [-90, 0]);
  const tx = useMotionValue(0), ty = useMotionValue(0);
  const sx = useSpring(tx, { stiffness: 90, damping: 14 }), sy = useSpring(ty, { stiffness: 90, damping: 14 });
  const [bursts, setBursts] = useState<number[]>([]);
  const follow = (e: PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    tx.set(((e.clientX - r.left) / r.width - .5) * 26);
    ty.set(((e.clientY - r.top) / r.height - .5) * 26);
  };
  const burst = () => setBursts(b => [...b.slice(-3), Date.now()]);
  return (
    <section ref={ref} className="ab-name">
      <div className="ab-dawn" onPointerMove={follow} onPointerLeave={() => { tx.set(0); ty.set(0); }}>
        <TwilightSky variant="dawn" />
        <motion.div className="ab-bigstar-rise" style={{ y: rise, rotate: spin }}>
          <motion.button type="button" className="ab-bigstar" onClick={burst} aria-label="Make the star shine" style={{ x: sx, y: sy }}>
            <Star size={160} />
            {bursts.map(id => (
              <span key={id} className="ab-burst" aria-hidden="true">
                {Array.from({ length: 12 }, (_, i) => (
                  <i key={i} style={{ "--a": `${i * 30 + 8}deg`, "--d": `${110 + (i % 3) * 45}px` } as CSSProperties}><Star size={i % 2 ? 12 : 18} /></i>
                ))}
              </span>
            ))}
          </motion.button>
        </motion.div>
        <span className="ab-dawn-hint">Tap the star</span>
      </div>
      <div className="ab-name-copy">
        <p className="al-eyebrow"><Star size={12} />The name</p>
        <h2><span className="ab-letters">{"Astrael".split("").map((c, i) => (
          <motion.span key={i} initial={{ opacity: 0, y: "0.4em" }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
            transition={{ delay: i * .07, duration: .6, ease: [.2, .7, .2, 1] }}>{c}</motion.span>
        ))}</span></h2>
        <p className="ab-meaning">“Star of God”</p>
        <p>That is the meaning we give The Astrael. The name brings together Nikita’s practice and Rounak’s work with data: one reads the sky, the other draws it, and both start from the same moment.</p>
      </div>
    </section>
  );
}

/* ---------- 5. What it becomes: a draggable shelf of the museum's work ---------- */
const WORKS = [
  { slug: "birth-sky", title: "The night of your birth" },
  { slug: "moon-phase", title: "The moon that night" },
  { slug: "our-story", title: "Our story" },
  { slug: "family-sky", title: "A family of skies" },
  { slug: "first-sky", title: "First sky" },
  { slug: "zodiac-poster", title: "Zodiac portrait" },
  { slug: "astro-poster", title: "An atlas of you" },
  { slug: "synastry", title: "Written together" },
];

function Shelf() {
  const track = useRef<HTMLDivElement>(null);
  const drag = useRef({ down: false, x: 0, left: 0, moved: false });
  const nudge = (dir: number) => track.current?.scrollBy({ left: dir * track.current.clientWidth * .7, behavior: "smooth" });
  return (
    <section className="ab-shelf">
      <header>
        <div>
          <p className="al-eyebrow"><Star size={12} />Made under these skies</p>
          <h2>What one moment becomes.</h2>
        </div>
        <div className="ab-shelf-nav">
          <button type="button" onClick={() => nudge(-1)} aria-label="Scroll back"><ChevronLeft size={18} /></button>
          <button type="button" onClick={() => nudge(1)} aria-label="Scroll forward"><ChevronRight size={18} /></button>
        </div>
      </header>
      <div ref={track} className="ab-track" data-lenis-prevent
        onPointerDown={e => { if (e.pointerType !== "mouse") return; drag.current = { down: true, x: e.clientX, left: track.current!.scrollLeft, moved: false }; }}
        onPointerMove={e => {
          const d = drag.current; if (!d.down) return;
          if (Math.abs(e.clientX - d.x) > 4) { d.moved = true; track.current!.classList.add("is-dragging"); }
          track.current!.scrollLeft = d.left - (e.clientX - d.x);
        }}
        onPointerUp={() => { drag.current.down = false; track.current!.classList.remove("is-dragging"); }}
        onPointerLeave={() => { drag.current.down = false; track.current!.classList.remove("is-dragging"); }}
        onClickCapture={e => { if (drag.current.moved) { e.preventDefault(); e.stopPropagation(); drag.current.moved = false; } }}>
        {WORKS.map((w, i) => (
          <motion.div key={w.slug} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
            transition={{ delay: (i % 4) * .08, duration: .6 }}>
            <Link to={"/" + w.slug} className="ab-work" draggable={false}>
              <img src={`/museum/${w.slug}.webp`} alt={`${w.title}, a sample from The Astrael Museum`} loading="lazy" draggable={false} />
              <span>{w.title}</span>
            </Link>
          </motion.div>
        ))}
      </div>
    </section>
  );
}

/* ---------- 6. Dusk: the invitation, just before the night footer ---------- */
function Closing() {
  return (
    <section className="ab-closing">
      <TwilightSky variant="dusk" />
      <ShootingStars count={2} />
      <motion.div className="ab-closing-copy" initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: .9 }}>
        <h2>Every sky is a little different.<br />Yours is waiting.</h2>
        <div className="ab-closing-actions">
          <Link className="al-btn" to="/star-map">Find your sky</Link>
          <Link className="al-btn al-light" to="/letters">Write to us</Link>
        </div>
      </motion.div>
    </section>
  );
}

export default function AboutMe() {
  return (
    <div className="ab">
      <SkyDial />
      <Manifesto />
      <section className="ab-people">
        <header>
          <p className="al-eyebrow"><Star size={12} />The people behind it</p>
          <h2>One reads the sky.<br />One draws it.</h2>
        </header>
        <div className="ab-people-grid">{PEOPLE.map(p => <PersonWindow key={p.name} p={p} />)}</div>
      </section>
      <Journey />
      <NameStar />
      <Shelf />
      <Closing />
    </div>
  );
}
