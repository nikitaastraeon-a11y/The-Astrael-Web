import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { featuredExhibits } from "@/data/museum";

const EVERY = 5000;   // ms per piece while the section is on screen
const STEP = 240;     // px of scrolling that turns to the next piece
const HOLD = 12000;   // after someone picks a piece, leave it for this long

// Home page Museum feature: cycles through every exhibit that has a `feature`
// in src/data/museum.ts. It moves on its own while visible, and scrolling past it
// turns the pieces too. Picking a thumbnail holds that piece for a while.
// Reduced motion: no timer, only scroll and clicks change it.
export default function MuseumShowcase() {
  const items = featuredExhibits;
  const [i, setI] = useState(0);
  const [visible, setVisible] = useState(false);
  const [held, setHeld] = useState(false);
  const box = useRef<HTMLElement>(null);
  const still = useRef(typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const next = () => setI(n => (n + 1) % items.length);

  // Only run while the section is on screen.
  useEffect(() => {
    const el = box.current; if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: .35 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Timer: restarts after every change, so a scroll turn doesn't get doubled up.
  useEffect(() => {
    if (!visible || held || still.current || items.length < 2) return;
    const t = window.setTimeout(next, EVERY);
    return () => window.clearTimeout(t);
  }, [i, visible, held, items.length]);

  // Scroll: every STEP px scrolled while the section is visible turns one piece.
  useEffect(() => {
    if (!visible || held || items.length < 2) return;
    let last = window.scrollY;
    const onScroll = () => {
      if (Math.abs(window.scrollY - last) >= STEP) { last = window.scrollY; next(); }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [visible, held, items.length]);

  useEffect(() => {
    if (!held) return;
    const t = window.setTimeout(() => setHeld(false), HOLD);
    return () => window.clearTimeout(t);
  }, [held, i]);

  const pick = (n: number) => { setI(n); setHeld(true); };

  if (!items.length) return null;
  const e = items[i];
  const f = e.feature!;
  const href = f.href ?? "/" + e.slug;

  return (
    <section ref={box} className="al-museum-feature al-showcase" aria-roledescription="carousel" aria-label="From the Museum">
      <Link to={href} className="al-museum-art" aria-label={e.title}>
        <img key={e.slug} className="al-showcase-img" src={`/museum/${e.slug}.webp`} alt={f.alt} />
      </Link>
      <div>
        <p className="al-eyebrow">The Astrael Museum · {e.title}</p>
        <div key={e.slug} className="al-showcase-copy" aria-live={held ? "polite" : "off"}>
          <h2>{f.headline}</h2>
          <p>{f.lede}</p>
        </div>
        <div className="al-actions">
          <Link className="al-btn" to={href}>{f.cta}</Link>
          <Link className="al-link" to="/museum">Browse the Museum</Link>
        </div>
        {items.length > 1 && (
          <div className="al-showcase-thumbs" role="tablist" aria-label="Choose a keepsake">
            {items.map((x, n) => (
              <button key={x.slug} type="button" role="tab" aria-selected={n === i} aria-label={x.title}
                className={n === i ? "is-on" : ""} onClick={() => pick(n)}>
                <img src={`/museum/${x.slug}.webp`} alt="" loading="lazy" />
                {n === i && visible && !held && !still.current && <span key={i} className="al-showcase-timer" style={{ animationDuration: EVERY + "ms" }} />}
              </button>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
