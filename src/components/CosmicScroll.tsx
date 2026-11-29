import { useRef, useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

/**
 * CosmicScroll — a fixed full-viewport sky-map that lives behind the entire
 * page. Two registers, not one theme inverted (see docs/UI_PRINCIPLES.md):
 *
 *   Dark mode  — "the sky": warm cream star-dots of many magnitudes, named
 *                bright stars + the visible planets as soft glowing points,
 *                meteors, all drawn filled and glowing.
 *   Light mode — "the star chart": the same field, drawn as a vintage
 *                engraved plate on paper — filled dark-ink dots (a real
 *                engraved plate uses solid ink, not hollow rings), no
 *                meteors, everything quieter. Never bright dots on paper;
 *                that reads as dirt, not sky.
 *
 * Colours are unified into two families — a warm gold/amber range for most
 * bodies and one iconic warm red reserved for Mars — instead of a different
 * saturated hue per planet. A different colour per object was reading as
 * clutter; two restrained families plus Mars reads as a set.
 *
 * Twinkle, drift and meteors are autonomous animation and stop under
 * prefers-reduced-motion; scroll-linked positioning (parallax, reveal) does
 * not, since it's a direct response to the user's own action.
 *
 * Hovering a named star or planet shows its astrological quality in a small
 * card. Only on hover-capable pointers (`(hover: hover) and (pointer: fine)`)
 * — there's no hover on touch, so this never becomes a tap-and-stick tooltip
 * on mobile. Positions are read every rAF frame into `positionsRef` (the
 * same px/py the canvas just drew), so hit-testing in the mousemove handler
 * always matches what's actually on screen — including as features fade out
 * on scroll, at which point they naturally stop matching.
 *
 * Single canvas + rAF loop.
 */

interface Star {
  x: number; y: number; r: number; depth: number; tw: number; twSpeed: number;
}
interface Meteor {
  x: number; y: number; vx: number; vy: number; life: number; max: number;
}
interface Feature {
  x: number; y: number;         // normalised screen pos
  label: string;
  glyph?: string;                // astrological glyph for planets
  quality: string;                // shown in the hover card
  colorDark: string;             // bare "H S% L%", no hsl() wrapper
  colorLight: string;
  r: number;                     // dot radius
  moon?: boolean;                // draw a crescent instead of a dot
}

// px/py/r/alpha for every feature, refreshed every rAF frame from the same
// numbers the canvas draws with. The mousemove handler reads this — never
// recomputes position independently — so hover hit-testing can't drift out
// of sync with what's actually rendered.
interface FeaturePosition { px: number; py: number; r: number; alpha: number }

// hsl string helper: takes a bare "H S% L%" (no wrapper) plus alpha, so
// colour + alpha composition is one function instead of fragile string
// surgery on a pre-built hsl(...) literal.
const withAlpha = (hsl: string, a: number) => `hsla(${hsl.replace(/\s+/g, ", ")}, ${a})`;

// Named anchor stars + visible planets, modelled on a planetarium chart.
// Positioned around the edges so they never sit under the hero content.
// The hero is a single centered column (headline, tagline, CTA, sky strip),
// roughly x 0.28-0.72 and y 0.20-0.78 of the viewport — the dead zone every
// entry below must clear. Betelgeuse and Rigel used to be standalone points
// here; they're now the two knee/shoulder stars of the Orion constellation
// group below instead, which is more accurate and less cluttered.
const FEATURES: Feature[] = [
  { x: 0.10, y: 0.14, label: "Mars",    glyph: "♂", quality: "Drive. Courage. Desire.",          colorDark: "8 45% 58%",   colorLight: "8 38% 40%",   r: 3.2 },
  { x: 0.42, y: 0.13, label: "Jupiter", glyph: "♃", quality: "Luck. Growth. Abundance.",          colorDark: "38 42% 64%",  colorLight: "35 30% 42%",  r: 3.4 },
  { x: 0.60, y: 0.15, label: "Uranus",  glyph: "♅", quality: "Change. Rebellion. Awakening.",     colorDark: "190 18% 62%", colorLight: "190 14% 40%", r: 2.4 },
  { x: 0.78, y: 0.40, label: "Moon",                quality: "Emotion. Instinct. The inner self.", colorDark: "45 30% 88%",  colorLight: "35 25% 35%",  r: 9, moon: true },
  { x: 0.84, y: 0.46, label: "Neptune", glyph: "♆", quality: "Dreams. Intuition. Illusion.",      colorDark: "205 20% 58%", colorLight: "205 16% 40%", r: 2.6 },
  { x: 0.88, y: 0.60, label: "Saturn",  glyph: "♄", quality: "Discipline. Structure. Time.",      colorDark: "42 48% 62%",  colorLight: "38 34% 40%",  r: 3.0 },
  { x: 0.92, y: 0.74, label: "Venus",   glyph: "♀", quality: "Love. Beauty. Harmony.",            colorDark: "45 45% 70%",  colorLight: "40 32% 42%",  r: 3.6 },
  { x: 0.30, y: 0.58, label: "Sirius",               quality: "The brightest star in the night sky.", colorDark: "40 28% 90%",  colorLight: "32 20% 38%",  r: 2.2 },
  { x: 0.38, y: 0.90, label: "Canopus",              quality: "A southern beacon. Second brightest star.", colorDark: "40 28% 90%",  colorLight: "32 20% 38%",  r: 2.6 },
];

// Generous hit buffer beyond the drawn radius — these dots are small (r 2-4px
// for most), and a hit zone that only matched the visible dot would be
// nearly unusable to actually hover.
const HIT_PADDING = 14;

const CosmicScroll = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const starsRef = useRef<Star[]>([]);
  const meteorsRef = useRef<Meteor[]>([]);
  const scrollRef = useRef(0);
  const targetScrollRef = useRef(0);
  const rafRef = useRef(0);
  const lastMeteorRef = useRef(0);
  const positionsRef = useRef<Record<string, FeaturePosition>>({});
  const hoveredLabelRef = useRef<string | null>(null);
  const [hovered, setHovered] = useState<(Feature & { screenX: number; screenY: number }) | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let w = 0, h = 0, dpr = 1;
    // Twinkle, drift and meteors are autonomous animation, not a response to
    // scroll — checked once since prefers-reduced-motion changing mid-session
    // is rare enough not to warrant a live listener here.
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // No hover on touch — skip hit-testing entirely rather than risk a
    // tooltip that appears on tap and won't go away.
    const canHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

    const seedStars = () => {
      const count = Math.min(460, Math.floor((w * h) / 3600));
      const stars: Star[] = [];
      for (let i = 0; i < count; i++) {
        const depth = Math.pow(Math.random(), 1.7); // many faint, few bright
        stars.push({
          x: Math.random(),
          y: Math.random(),
          r: 0.55 + depth * 2.3, // a bit bigger across the board — more presence, same pattern
          depth,
          tw: Math.random() * Math.PI * 2,
          twSpeed: 0.5 + Math.random() * 1.7,
        });
      }
      starsRef.current = stars;
    };

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = w + "px";
      canvas.style.height = h + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      seedStars();
    };

    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      targetScrollRef.current = max > 0 ? Math.min(1, window.scrollY / max) : 0;
    };

    const spawnMeteor = () => {
      const fromLeft = Math.random() > 0.5;
      const speed = 6 + Math.random() * 5;
      meteorsRef.current.push({
        x: fromLeft ? -40 : w + 40,
        y: Math.random() * h * 0.5,
        vx: (fromLeft ? 1 : -1) * speed,
        vy: speed * (0.45 + Math.random() * 0.4),
        life: 0,
        max: 60 + Math.random() * 40,
      });
    };

    let t = 0;
    const render = () => {
      t += 0.016;
      scrollRef.current += (targetScrollRef.current - scrollRef.current) * 0.06;
      const scroll = scrollRef.current;
      const isDark = document.documentElement.classList.contains("dark");
      ctx.clearRect(0, 0, w, h);

      // ── Field of faint stars ────────────────────────────────────────────
      // Higher floor (0.58, was 0.4) so more of the field is already showing
      // at rest in the hero, not just after scrolling into it.
      const stars = starsRef.current;
      const reveal = 0.58 + scroll * 0.42;
      for (let i = 0; i < stars.length; i++) {
        const s = stars[i];
        if (s.depth > reveal) continue;
        const par = scroll * (isDark ? 40 + s.depth * 160 : 30 + s.depth * 120);
        const drift = reduceMotion ? 0 : Math.sin(t * 0.05 + s.x * 6) * (1 + s.depth * (isDark ? 3 : 2));
        let py = s.y * h - par + drift;
        py = ((py % h) + h) % h;
        const px = s.x * w + (reduceMotion ? 0 : Math.sin(t * 0.03 + s.y * 5) * s.depth * (isDark ? 4 : 3));
        const fade = Math.min(1, (reveal - s.depth) * 4);

        if (isDark) {
          const twinkle = reduceMotion ? 1 : 0.55 + 0.45 * Math.sin(t * s.twSpeed + s.tw);
          const alpha = (0.27 + s.depth * 0.62) * twinkle * fade;
          ctx.beginPath();
          ctx.arc(px, py, s.r, 0, Math.PI * 2);
          ctx.fillStyle = `hsla(42, 34%, 90%, ${alpha})`;
          ctx.fill();
          if (s.depth > 0.82) {
            ctx.beginPath();
            ctx.arc(px, py, s.r * 3.5, 0, Math.PI * 2);
            ctx.fillStyle = `hsla(42, 40%, 88%, ${alpha * 0.08})`;
            ctx.fill();
          }
        } else {
          // Star chart on paper: filled dark-ink dots, like a real engraved
          // plate (those use solid ink, not hollow rings — the hollow
          // version read as too faint to register as "stars" at a glance).
          const twinkle = reduceMotion ? 1 : 0.65 + 0.35 * Math.sin(t * s.twSpeed * 0.6 + s.tw);
          const alpha = (0.16 + s.depth * 0.36) * twinkle * fade;
          ctx.beginPath();
          ctx.arc(px, py, s.r * 0.85, 0, Math.PI * 2);
          ctx.fillStyle = `hsla(30, 26%, 24%, ${alpha})`;
          ctx.fill();
        }
      }

      // ── Named stars + planets (hero region, fade out on scroll) ─────────
      // Planets are deliberately much fainter than the field stars now —
      // this is the minimalist read: the stars carry the atmosphere, the
      // planets are barely-there accents rather than competing focal points.
      const featAlpha = Math.max(0, 1 - scroll * 2.4) * (isDark ? 0.42 : 0.32);
      if (featAlpha > 0.01) {
        for (const f of FEATURES) {
          const color = isDark ? f.colorDark : f.colorLight;
          const px = f.x * w;
          const py = f.y * h - scroll * 80;
          const tw = reduceMotion ? 1 : 0.7 + 0.3 * Math.sin(t * 0.9 + f.x * 8);
          const a = featAlpha * tw;

          // Recorded every frame so the mousemove handler always hit-tests
          // against exactly what's on screen right now, including as this
          // fades out with scroll.
          positionsRef.current[f.label] = { px, py, r: f.r, alpha: featAlpha };

          const isHovered = canHover && hoveredLabelRef.current === f.label;
          // Gentle glow-up on hover — bigger, brighter halo, nothing that
          // needs its own animation loop, since the twinkle sine already
          // gives it life and the halo boost just rides on top of that.
          const haloBoost = isHovered ? 2.2 : 1;
          const coreBoost = isHovered ? 1.35 : 1;

          if (f.moon) {
            // soft crescent moon — glowing fill in dark mode, quiet ink
            // outline weight in light mode, same carve technique either way
            ctx.save();
            ctx.globalAlpha = isDark ? featAlpha : featAlpha * 0.7;
            ctx.beginPath();
            ctx.arc(px, py, f.r, 0, Math.PI * 2);
            ctx.fillStyle = withAlpha(color, 1);
            ctx.fill();
            ctx.globalCompositeOperation = "destination-out";
            ctx.beginPath();
            ctx.arc(px + f.r * 0.55, py - f.r * 0.25, f.r * 0.92, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          } else {
            // halo
            ctx.beginPath();
            ctx.arc(px, py, f.r * 3 * (isHovered ? 1.3 : 1), 0, Math.PI * 2);
            ctx.fillStyle = withAlpha(color, a * 0.12 * haloBoost);
            ctx.fill();
            // core dot
            ctx.beginPath();
            ctx.arc(px, py, f.r * coreBoost, 0, Math.PI * 2);
            ctx.fillStyle = withAlpha(color, Math.min(1, a * coreBoost));
            ctx.fill();
          }

          // label
          ctx.globalAlpha = featAlpha * 0.85;
          ctx.font = "13px 'Space Mono', monospace";
          ctx.fillStyle = `hsl(${color})`;
          ctx.textAlign = "left";
          ctx.fillText(f.label, px + f.r + 8, py - 6);
          if (f.glyph) {
            ctx.font = "12px 'Space Mono', monospace";
            ctx.fillText(f.glyph, px + f.r + 8, py + 10);
          }
          ctx.globalAlpha = 1;
        }
      } else if (canHover) {
        // Scrolled past the hero region entirely — nothing here is visible
        // any more, so clear recorded positions or a stale one from before
        // the scroll could still match the mouse.
        positionsRef.current = {};
      }

      // ── Meteors (dark mode only, and only with motion allowed — a bright
      //    streak on paper reads wrong, and a moving streak is exactly the
      //    autonomous motion reduced-motion is asking to not see) ──────────
      if (isDark && !reduceMotion) {
        const now = performance.now();
        const interval = 4400 - scroll * 2400;
        if (now - lastMeteorRef.current > interval && Math.random() > 0.45) {
          spawnMeteor();
          lastMeteorRef.current = now;
        }
      }
      const meteors = meteorsRef.current;
      for (let i = meteors.length - 1; i >= 0; i--) {
        const m = meteors[i];
        m.x += m.vx; m.y += m.vy; m.life++;
        const lifeRatio = m.life / m.max;
        const a = Math.sin(lifeRatio * Math.PI) * 0.5;
        const tailX = m.x - m.vx * 4;
        const tailY = m.y - m.vy * 4;
        const grad = ctx.createLinearGradient(m.x, m.y, tailX, tailY);
        grad.addColorStop(0, `hsla(42, 40%, 94%, ${a})`);
        grad.addColorStop(1, "hsla(42, 40%, 94%, 0)");
        ctx.strokeStyle = grad;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(m.x, m.y);
        ctx.lineTo(tailX, tailY);
        ctx.stroke();
        if (m.life >= m.max || m.x < -60 || m.x > w + 60 || m.y > h + 60) {
          meteors.splice(i, 1);
        }
      }

      rafRef.current = requestAnimationFrame(render);
    };

    // Hit-test the mouse against this frame's recorded positions — never
    // recomputes px/py itself, so it can't drift out of sync with the canvas.
    const onMouseMove = (e: MouseEvent) => {
      const positions = positionsRef.current;
      let closestLabel: string | null = null;
      let closestDist = Infinity;
      for (const label in positions) {
        const p = positions[label];
        if (p.alpha < 0.15) continue; // too faded to count as "there"
        const dist = Math.hypot(e.clientX - p.px, e.clientY - p.py);
        if (dist < p.r + HIT_PADDING && dist < closestDist) {
          closestDist = dist;
          closestLabel = label;
        }
      }
      if (closestLabel !== hoveredLabelRef.current) {
        hoveredLabelRef.current = closestLabel;
        if (closestLabel) {
          const feature = FEATURES.find((f) => f.label === closestLabel);
          const p = positions[closestLabel];
          if (feature && p) setHovered({ ...feature, screenX: p.px, screenY: p.py });
        } else {
          setHovered(null);
        }
      } else if (closestLabel) {
        // Same target — refresh its screen position in case scroll moved it
        // since the last match. Cheap: only runs while a hover is active.
        const p = positions[closestLabel];
        setHovered((prev) =>
          prev && p && (prev.screenX !== p.px || prev.screenY !== p.py)
            ? { ...prev, screenX: p.px, screenY: p.py }
            : prev
        );
      }
    };

    const onPointerLeaveWindow = () => {
      hoveredLabelRef.current = null;
      setHovered(null);
    };

    resize();
    onScroll();
    render();
    window.addEventListener("resize", resize);
    window.addEventListener("scroll", onScroll, { passive: true });
    if (canHover) {
      window.addEventListener("mousemove", onMouseMove, { passive: true });
      document.addEventListener("mouseleave", onPointerLeaveWindow);
    }
    return () => {
      cancelAnimationFrame(rafRef.current);
      window.removeEventListener("resize", resize);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("mousemove", onMouseMove);
      document.removeEventListener("mouseleave", onPointerLeaveWindow);
    };
  }, []);

  return (
    <>
      <canvas
        ref={canvasRef}
        className="fixed inset-0 z-0 pointer-events-none"
        aria-hidden="true"
      />
      <AnimatePresence>
        {hovered && (() => {
          // Framer Motion owns the `transform` property to animate y/scale
          // below — a manual transform in `style` gets silently clobbered by
          // it, which is what put every tooltip at (0,0) in the first pass.
          // Position with left/top instead and let Framer Motion's own
          // transform layer handle the entrance motion on top of that.
          //
          // Two edges to dodge: the fixed navbar along the top (Mars and
          // Jupiter sit close enough to y=0 to collide with it), and the
          // right edge of the viewport (Venus sits close enough to x=w that
          // the default right-of-dot placement would run off-screen).
          const flipBelow = hovered.screenY - 12 < 90;
          const flipLeft = hovered.screenX > window.innerWidth - 200;
          const top = flipBelow ? hovered.screenY + hovered.r + 16 : hovered.screenY - 12;
          const left = flipLeft ? hovered.screenX - 14 : hovered.screenX + 14;
          return (
            <motion.div
              key={hovered.label}
              className="fixed z-40 pointer-events-none"
              style={{ left, top, x: flipLeft ? "-100%" : 0 }}
              initial={{ opacity: 0, y: 6, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 4, scale: 0.97 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            >
              <div className="glass-card frame-corners border border-border/70 px-3.5 py-2.5 min-w-[10rem] max-w-[13rem]">
                <div className="flex items-center gap-1.5">
                  {hovered.glyph && <span className="text-[13px] text-foreground/70">{hovered.glyph}</span>}
                  <span className="hud-label">{hovered.label}</span>
                </div>
                <p className="font-body text-[12px] text-muted-foreground mt-1 leading-snug">
                  {hovered.quality}
                </p>
              </div>
            </motion.div>
          );
        })()}
      </AnimatePresence>
    </>
  );
};

export default CosmicScroll;
