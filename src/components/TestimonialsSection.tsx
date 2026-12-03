import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { etsyShopUrl } from "@/data/etsySnapshot";
import { Link } from "@/lib/router";
import TwilightSky from "@/components/sky/TwilightSky";
import ShootingStars from "@/components/sky/ShootingStars";
import { reviewStats } from "@/data/reviews";
import { featuredReviews } from "@/data/featuredReviews";

type R = (typeof featuredReviews)[number];
type Note = R & { style: CSSProperties };

// Fisher–Yates: a fresh order on every visit, so the drift never reads the same twice.
// The server HTML and the first browser render use a fixed seed, so they match; the real
// randomness starts once the page has hydrated.
type Rng = () => number;
const seeded = (seed: number): Rng => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
function shuffle<T>(list: T[], rng: Rng) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

// Each review gets its own height and float rhythm, so the line feels loose and hand-placed.
const place = (r: R, rand: (min: number, max: number) => number): Note => ({
  ...r,
  style: {
    "--rise": `${rand(-1.8, 1.8).toFixed(2)}rem`,
    "--bob": `${rand(5, 8).toFixed(2)}s`,
    "--bob-delay": `${(-rand(0, 8)).toFixed(2)}s`,
  } as CSSProperties,
});

// A bank of grainy clouds, scattered differently on every visit.
const makeClouds = (rand: (min: number, max: number) => number) => Array.from({ length: 7 }, (_, i) => ({
  left: `${(i / 7) * 100 + rand(-8, 4)}%`,
  top: `${rand(-10, 45)}%`,
  width: `${rand(34, 52)}%`,
  height: `${rand(55, 85)}%`,
  "--drift": `${rand(28, 46).toFixed(1)}s`,
  "--drift-delay": `${(-rand(0, 40)).toFixed(1)}s`,
  "--tone": i % 3 === 0 ? "#e9c9d8" : i % 3 === 1 ? "#c9b7de" : "#f1d6cf",
} as CSSProperties));

const layout = (rng: Rng) => {
  const rand = (min: number, max: number) => min + rng() * (max - min);
  return { notes: shuffle(featuredReviews, rng).map((r) => place(r, rand)), clouds: makeClouds(rand) };
};

// Words always readable: each review sits in its own small clearing in the cloud.
// Hovering a review widens its clearing, so the clouds seem to part around it.
function Card({ r, copy }: { r: Note; copy?: boolean }) {
  return (
    <figure className="al-skynote" style={r.style} tabIndex={copy ? -1 : 0}>
      <blockquote>“{r.text}”</blockquote>
      <figcaption><span className="al-review-stars" aria-label="5 out of 5 stars">★★★★★</span> {r.name}</figcaption>
    </figure>
  );
}

// Reviews drift through a cloudy dusk sky. The cursor clears a hole in the clouds wherever it goes.
// One line; the set is drawn twice so the loop has no seam (the copy is hidden from screen readers).
export default function TestimonialsSection() {
  const { total, avg } = reviewStats();
  const [{ notes, clouds }, setLayout] = useState(() => layout(seeded(7)));
  useEffect(() => setLayout(layout(Math.random)), []);
  const sky = useRef<HTMLDivElement>(null);

  const move = (e: PointerEvent<HTMLDivElement>) => {
    const el = sky.current; if (!el) return;
    const b = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${e.clientX - b.left}px`);
    el.style.setProperty("--my", `${e.clientY - b.top}px`);
  };

  return (
    <section className="al-band al-review-wall" aria-labelledby="reviews-title">
      <header className="al-review-head">
        <h2 id="reviews-title">From Nikita’s readers</h2>
        <p className="al-reviews-more">
          <span><b>{avg.toFixed(2)}</b> out of 5 from {total} reviews on <a className="al-link" href={etsyShopUrl} target="_blank" rel="noopener noreferrer">Etsy</a>.</span>
          <Link className="al-link" to="/reviews">Read every review</Link>
        </p>
      </header>
      <div ref={sky} className="al-window al-review-sky" onPointerMove={move}>
        <TwilightSky variant="dusk" />
        <ShootingStars count={1} />
        <div className="al-cloudbank" aria-hidden="true">
          {clouds.map((style, i) => <span key={i} className="al-cloud" style={style} />)}
        </div>
        <div className="al-drift">
          <div className="al-drift-track" style={{ animationDuration: notes.length * 8 + "s" }}>
            <div className="al-drift-set">{notes.map(r => <Card key={r.name + r.text} r={r} />)}</div>
            <div className="al-drift-set" aria-hidden="true">{notes.map(r => <Card key={r.name + r.text} r={r} copy />)}</div>
          </div>
        </div>
      </div>
    </section>
  );
}
