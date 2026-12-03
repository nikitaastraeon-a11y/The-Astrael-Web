"use client";
import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { etsyShopUrl } from "@/data/etsySnapshot";
import { Link } from "@/lib/router";
import { animate, motion, useInView, useMotionValue, useScroll, useTransform, type MotionValue } from "framer-motion";
import NightSky from "@/components/sky/NightSky";
import TwilightSky from "@/components/sky/TwilightSky";
import ShootingStars from "@/components/sky/ShootingStars";
import Star from "@/components/sky/Star";
import { listReviews, reviewStats, type Review } from "@/lib/catalog";
import "./Reviews.css";

const reviews = listReviews();

// Reviews: a night of voices. Every review is a star in the opening sky; then the numbers,
// the themes readers keep returning to, one review read slowly, the full library, and dusk.

const PAGE = 24;
type Filter = "words" | "all" | "4";
const fmtDate = (iso: string) =>
  new Date(iso + "T12:00:00Z").toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" });
const ease = [.2, .7, .2, 1] as const;

function Stars({ rating }: { rating: number }) {
  return (
    <span className="rv-stars" role="img" aria-label={`${rating} out of 5 stars`}>
      {"★".repeat(rating)}<span aria-hidden="true">{"★".repeat(5 - rating)}</span>
    </span>
  );
}

/* ---------- Numbers that count up when they come into view ---------- */
function CountUp({ to, decimals = 0, duration = 1.6 }: { to: number; decimals?: number; duration?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const seen = useInView(ref, { once: true });
  const [v, setV] = useState(0);
  useEffect(() => {
    if (!seen) return;
    const c = animate(0, to, { duration, ease, onUpdate: setV });
    return () => c.stop();
  }, [seen, to, duration]);
  return <span ref={ref} className="rv-count-up">{v.toFixed(decimals)}</span>;
}

/* ---------- 1. The sky of voices: one star per review ---------- */
// A seeded scatter, so every visitor sees the same constellation of readers.
function scatter(n: number) {
  let s = 7;
  const r = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  return Array.from({ length: n }, () => ({ x: 4 + r() * 92, y: 8 + Math.pow(r(), 1.35) * 62, tw: 2.5 + r() * 4, d: -r() * 6 }));
}

function VoiceSky({ stats }: { stats: ReturnType<typeof reviewStats> }) {
  const spots = useMemo(() => scatter(reviews.length), []);
  const spoken = useMemo(() => reviews.map((r, i) => ({ r, i })).filter(({ r }) => r.text && r.text.length < 220), []);
  const [active, setActive] = useState<number | null>(null);
  const [hovering, setHovering] = useState(false);

  // While nobody is pointing at a star, the sky reads one out on its own every few seconds.
  useEffect(() => {
    if (hovering || !spoken.length) return;
    const pick = () => setActive(spoken[Math.floor(Math.random() * spoken.length)].i);
    const first = window.setTimeout(pick, 1400);
    const t = window.setInterval(pick, 4800);
    return () => { window.clearTimeout(first); window.clearInterval(t); };
  }, [hovering, spoken]);

  const a = active != null ? reviews[active] : null;
  const spot = active != null ? spots[active] : null;

  return (
    <section className="rv-hero">
      <NightSky trees density={0.6} />
      <ShootingStars count={2} />
      <div className="rv-voices" onPointerEnter={() => setHovering(true)} onPointerLeave={() => setHovering(false)} aria-hidden="true">
        {reviews.map((r, i) => (
          <button key={i} type="button" tabIndex={-1}
            className={"rv-voice" + (r.text ? " has-words" : "") + (i === active ? " is-on" : "")}
            style={{ left: spots[i].x + "%", top: spots[i].y + "%", "--tw": spots[i].tw + "s", "--d": spots[i].d + "s", "--in": i * 14 + "ms" } as CSSProperties}
            onPointerEnter={() => r.text && setActive(i)} onClick={() => r.text && setActive(i)}>
            <Star size={r.text ? (r.text.length > 120 ? 15 : 11) : 7} />
          </button>
        ))}
        {a && spot && (
          <motion.figure key={active} className={"rv-voice-card" + (spot.x > 60 ? " is-left" : "")}
            style={{ left: spot.x + "%", top: spot.y + "%" }}
            initial={{ opacity: 0, y: 8, scale: .96 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: .45, ease }}>
            <blockquote>“{a.text.replace(/\s+/g, " ")}”</blockquote>
            <figcaption>{a.name} · {fmtDate(a.date)}</figcaption>
          </motion.figure>
        )}
      </div>
      <div className="rv-hero-copy">
        <motion.p className="al-eyebrow" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: .2 }}><Star size={12} />Review library</motion.p>
        <motion.h1 initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .9, ease }}>
          What readers say about Nikita’s readings
        </motion.h1>
        <motion.p className="rv-hero-sub" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .25, duration: .8, ease }}>
          Each star above is one of {stats.total} reviews. Point at a bright one to hear it.
        </motion.p>
      </div>
    </section>
  );
}

/* ---------- 2. The numbers ---------- */
function Summary({ stats }: { stats: ReturnType<typeof reviewStats> }) {
  return (
    <section className="rv-summary">
      <motion.div className="rv-score" initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: .7, ease }}>
        <strong><CountUp to={stats.avg} decimals={2} /></strong>
        <Stars rating={Math.round(stats.avg)} />
        <span><CountUp to={stats.total} /> reviews on Etsy since {fmtDate(stats.since).replace(/ \d+,/, "")}</span>
      </motion.div>
      <dl className="rv-bars">
        {stats.byStar.map(({ star, count }, i) => (
          <div key={star}>
            <dt>{star} star</dt>
            <dd>
              <span className="rv-bar">
                <motion.span initial={{ scaleX: 0 }} whileInView={{ scaleX: count / stats.total }} viewport={{ once: true }}
                  transition={{ delay: .15 + i * .1, duration: 1.1, ease }} />
              </span>
              <span className="rv-count al-num">{count}</span>
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

/* ---------- 3. What readers keep saying (each one filters the library) ---------- */
const THEMES = [
  { key: "detailed", label: "Detailed", test: /detail|thorough|in.depth|depth/i },
  { key: "accurate", label: "Accurate", test: /accura|exactly me|resonat|precis/i },
  { key: "insight", label: "Insightful", test: /insight|clarity|clear|eye/i },
  { key: "recommend", label: "Would recommend", test: /recomm|reccom/i },
  { key: "fast", label: "Quick delivery", test: /quick|fast|24 hours|turnaround|little time/i },
  { key: "return", label: "Came back for more", test: /again|repeat|come back|another reading|more readings|purchase more|returned/i },
] as const;
type ThemeKey = (typeof THEMES)[number]["key"];

function Themes({ theme, onPick }: { theme: ThemeKey | null; onPick: (k: ThemeKey | null) => void }) {
  const counts = useMemo(() => THEMES.map(t => reviews.filter(r => t.test.test(r.text)).length), []);
  return (
    <section className="rv-themes">
      <header>
        <p className="al-eyebrow"><Star size={12} />In their own words</p>
        <h2>What readers keep coming back to</h2>
      </header>
      <ul>
        {THEMES.map((t, i) => (
          <motion.li key={t.key} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * .07, duration: .6, ease }}>
            <button type="button" aria-pressed={theme === t.key} onClick={() => { onPick(theme === t.key ? null : t.key); document.getElementById("library")?.scrollIntoView({ behavior: "smooth" }); }}>
              <strong><CountUp to={counts[i]} duration={1.2} /></strong>
              <span>{t.label}</span>
              <small>{theme === t.key ? "Showing these" : "Read them"}</small>
            </button>
          </motion.li>
        ))}
      </ul>
    </section>
  );
}

/* ---------- 4. One review, read slowly: words light up as you scroll ---------- */
const STANDOUT = reviews.find(r => r.text.startsWith("So much of this felt incredibly accurate"));

function Word({ word, i, n, progress }: { word: string; i: number; n: number; progress: MotionValue<number> }) {
  const opacity = useTransform(progress, [i / n, (i + 1) / n], [0.16, 1]);
  return <motion.span style={{ opacity }}>{word} </motion.span>;
}
function Standout() {
  const ref = useRef<HTMLParagraphElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 85%", "end 50%"] });
  if (!STANDOUT) return null;
  const text = "“" + STANDOUT.text.replace(/\s+/g, " ") + "”";
  const words = text.split(" ");
  return (
    <section className="rv-standout">
      <p ref={ref} aria-label={text}>
        <span aria-hidden="true">{words.map((w, i) => <Word key={i} word={w} i={i} n={words.length} progress={scrollYProgress} />)}</span>
      </p>
      <p className="rv-standout-by"><Star size={12} />{STANDOUT.name}, {fmtDate(STANDOUT.date)}</p>
    </section>
  );
}

/* ---------- 5. The library ---------- */
function highlight(text: string, q: string): ReactNode {
  if (!q) return text;
  const parts = text.split(new RegExp(`(${q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")})`, "gi"));
  return parts.map((p, i) => (i % 2 ? <mark key={i}>{p}</mark> : p));
}

function Library({ theme, setTheme }: { theme: ThemeKey | null; setTheme: (k: ThemeKey | null) => void }) {
  const stats = useMemo(() => reviewStats(), []);
  const [filter, setFilter] = useState<Filter>("words");
  const [query, setQuery] = useState("");
  const [oldest, setOldest] = useState(false);
  const [shown, setShown] = useState(PAGE);

  useEffect(() => setShown(PAGE), [theme]);

  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    const t = THEMES.find(x => x.key === theme);
    const out = reviews.filter((r: Review) =>
      (filter === "all" || (filter === "words" ? !!r.text : r.rating === 4)) &&
      (!t || t.test.test(r.text)) &&
      (!q || r.text.toLowerCase().includes(q) || r.name.toLowerCase().includes(q)));
    return oldest ? [...out].reverse() : out;
  }, [filter, query, oldest, theme]);

  const reset = (fn: () => void) => { fn(); setShown(PAGE); };
  const visible = list.slice(0, shown);
  const q = query.trim();
  const themeLabel = THEMES.find(x => x.key === theme)?.label;

  return (
    <section id="library" className="rv-library">
      <header>
        <p className="al-eyebrow"><Star size={12} />Every review</p>
        <h2>Shown word for word, emoji and all</h2>
        <p>Every review here was left on Nikita’s <a className="al-link" href={etsyShopUrl} target="_blank" rel="noopener noreferrer">Etsy shop</a> by a buyer of her readings. None are left out.</p>
      </header>

      <div className="rv-tools" role="search">
        <div className="rv-chips" role="group" aria-label="Show">
          {([["words", `With words (${stats.withWords})`], ["all", `All (${stats.total})`], ["4", `4 star (${stats.byStar[1].count})`]] as const).map(([key, label]) => (
            <button key={key} type="button" aria-pressed={filter === key} onClick={() => reset(() => setFilter(key))}>{label}</button>
          ))}
          {themeLabel && <button type="button" aria-pressed="true" className="rv-chip-theme" onClick={() => setTheme(null)}>{themeLabel} ×</button>}
        </div>
        <label className="rv-search">
          <span className="sr-only">Search reviews</span>
          <input type="search" placeholder="Search reviews, e.g. career, detailed" value={query} onChange={(e) => reset(() => setQuery(e.target.value))} />
        </label>
        <button type="button" className="rv-sort" onClick={() => reset(() => setOldest((o) => !o))}>
          {oldest ? "Oldest first" : "Newest first"}
        </button>
      </div>

      <p className="rv-status" aria-live="polite">
        {list.length === 0 ? "No reviews match that search." : `Showing ${visible.length} of ${list.length}`}
      </p>

      <ol className="rv-grid">
        {visible.map((r, i) => (
          <motion.li key={`${r.date}-${r.name}-${i}-${filter}-${theme}`} className={r.text ? "" : "is-quiet"}
            initial={{ opacity: 0, y: 26 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-40px" }}
            transition={{ delay: (i % 3) * .07, duration: .6, ease }}>
            <Stars rating={r.rating} />
            {r.text
              ? <blockquote>{r.text.split(/\n+/).map((line, j) => <p key={j}>{highlight(line, q)}</p>)}</blockquote>
              : <p className="rv-none">Left {r.rating} stars without a written review.</p>}
            <footer><b>{r.name}</b> · <time dateTime={r.date}>{fmtDate(r.date)}</time> · Etsy buyer</footer>
          </motion.li>
        ))}
      </ol>

      {shown < list.length && (
        <div className="rv-more">
          <button type="button" className="al-btn al-ghost" onClick={() => setShown((s) => s + PAGE)}>
            Show {Math.min(PAGE, list.length - shown)} more
          </button>
        </div>
      )}
    </section>
  );
}

/* ---------- 6. Dusk: the invitation ---------- */
function Closing() {
  return (
    <section className="rv-closing">
      <TwilightSky variant="dusk" />
      <ShootingStars count={2} />
      <motion.div className="rv-closing-copy" initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: .9, ease }}>
        <h2>Your chart, read by Nikita.<br />Your words could be next.</h2>
        <p>Every reading starts from your own Vedic birth chart.</p>
        <div>
          <Link className="al-btn" to="/shop">Browse readings</Link>
          <Link className="al-btn al-light" to="/vedic-chart">Read your birth chart</Link>
        </div>
      </motion.div>
    </section>
  );
}

export default function Reviews() {
  const stats = useMemo(() => reviewStats(), []);
  const [theme, setTheme] = useState<ThemeKey | null>(null);
  return (
    <main className="rv">
      <VoiceSky stats={stats} />
      <Summary stats={stats} />
      <Themes theme={theme} onPick={setTheme} />
      <Standout />
      <Library theme={theme} setTheme={setTheme} />
      <Closing />
    </main>
  );
}
