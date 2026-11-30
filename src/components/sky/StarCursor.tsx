import { useEffect, useRef } from "react";
import { STAR_PATH } from "./Star";

/**
 * The site cursor: the Astrael star, trailed by a tail of sparkles.
 * - The star itself is a native CSS cursor (no lag); it turns dusk pink over clickable things.
 * - The tail is a canvas overlay, only on fine pointers and only without reduced motion.
 * Cursor styles live in src/styles/soft.css (`html.al-star-cursor`).
 */

const SIZE = 28;

function cursorUrl(fill: string, stroke: string, size = SIZE) {
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="200 40 800 800">` +
    `<path d="${STAR_PATH}" fill="${fill}" stroke="${stroke}" stroke-width="34" stroke-linejoin="round"/></svg>`;
  const h = Math.round(size / 2);
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}") ${h} ${h}`;
}

// Resolve a token and normalise it to hex/rgba (tokens may be `hsl(var(--x))` with space syntax).
let probe: CanvasRenderingContext2D | null = null;
const cssVar = (name: string) => {
  const raw = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  if (!raw) return "";
  probe ??= document.createElement("canvas").getContext("2d");
  if (!probe) return raw;
  probe.fillStyle = "#000";
  probe.fillStyle = raw;
  return String(probe.fillStyle);
};

type Spark = { x: number; y: number; vx: number; vy: number; age: number; life: number; size: number; rot: number; spin: number; color: string; dot: boolean };

export default function StarCursor() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // The star cursor, recoloured whenever the theme flips.
  useEffect(() => {
    const finePointer = window.matchMedia("(pointer: fine)");
    if (!finePointer.matches) return;
    const root = document.documentElement;

    const paint = () => {
      const dark = root.classList.contains("dark");
      const star = dark ? cssVar("--al-star") : cssVar("--al-gold");
      const edge = dark ? cssVar("--al-night") || "#10131f" : cssVar("--al-paper") || "#fff";
      root.style.setProperty("--al-cursor", cursorUrl(star, edge));
      root.style.setProperty("--al-cursor-hover", cursorUrl(cssVar("--al-accent"), edge, SIZE + 4));
    };
    paint();
    root.classList.add("al-star-cursor");
    const mo = new MutationObserver(paint);
    mo.observe(root, { attributes: true, attributeFilter: ["class"] });
    return () => {
      mo.disconnect();
      root.classList.remove("al-star-cursor");
    };
  }, []);

  // The sparkly tail.
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (!window.matchMedia("(pointer: fine)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const sparks: Spark[] = [];
    let raf = 0;
    let last = 0;
    let px = -1;
    let py = -1;
    let palette: string[] = [];

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    const readPalette = () => {
      const dark = document.documentElement.classList.contains("dark");
      palette = dark
        ? [cssVar("--al-star"), cssVar("--al-star"), cssVar("--al-gold"), cssVar("--al-accent")]
        : [cssVar("--al-gold"), cssVar("--al-gold"), cssVar("--al-accent"), cssVar("--al-muted")];
    };

    const spawn = (x: number, y: number, speed: number) => {
      const dot = Math.random() < 0.35;
      sparks.push({
        x: x + (Math.random() - 0.5) * 6,
        y: y + (Math.random() - 0.5) * 6,
        vx: (Math.random() - 0.5) * 18,
        vy: 8 + Math.random() * 22, // drifts gently down, like falling dust
        age: 0,
        life: 0.55 + Math.random() * 0.6 + Math.min(speed, 40) / 120,
        size: dot ? 0.8 + Math.random() * 1.2 : 2.5 + Math.random() * 4,
        rot: Math.random() * Math.PI,
        spin: (Math.random() - 0.5) * 3,
        color: palette[(Math.random() * palette.length) | 0] || "#a9bcdc",
        dot,
      });
      if (sparks.length > 160) sparks.shift();
    };

    const drawSparkle = (s: Spark, alpha: number) => {
      const r = s.size * (0.6 + 0.4 * alpha);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = s.color;
      ctx.beginPath();
      if (s.dot) {
        ctx.arc(s.x, s.y, r, 0, Math.PI * 2);
      } else {
        // a four-point sparkle with pinched waist
        ctx.save();
        ctx.translate(s.x, s.y);
        ctx.rotate(s.rot);
        const w = r * 0.18;
        ctx.moveTo(0, -r);
        ctx.quadraticCurveTo(w, -w, r, 0);
        ctx.quadraticCurveTo(w, w, 0, r);
        ctx.quadraticCurveTo(-w, w, -r, 0);
        ctx.quadraticCurveTo(-w, -w, 0, -r);
        ctx.restore();
      }
      ctx.fill();
    };

    const frame = (t: number) => {
      const dt = last ? Math.min((t - last) / 1000, 0.05) : 0.016;
      last = t;
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.age += dt;
        if (s.age >= s.life) { sparks.splice(i, 1); continue; }
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.vx *= 0.96;
        s.rot += s.spin * dt;
        const k = 1 - s.age / s.life;
        const twinkle = 0.75 + 0.25 * Math.sin(s.age * 22 + s.rot * 5);
        drawSparkle(s, k * k * twinkle);
      }
      ctx.globalAlpha = 1;
      if (sparks.length) raf = requestAnimationFrame(frame);
      else { raf = 0; last = 0; }
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" && e.pointerType !== "pen") return;
      if (px < 0) { px = e.clientX; py = e.clientY; return; }
      const dx = e.clientX - px;
      const dy = e.clientY - py;
      const dist = Math.hypot(dx, dy);
      const steps = Math.min(Math.floor(dist / 7), 6);
      for (let i = 1; i <= steps; i++) spawn(px + (dx * i) / steps, py + (dy * i) / steps, dist);
      if (steps) { px = e.clientX; py = e.clientY; }
      if (!raf && sparks.length) raf = requestAnimationFrame(frame);
    };
    const onLeave = () => { px = -1; py = -1; };

    resize();
    readPalette();
    const mo = new MutationObserver(readPalette);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(raf);
      mo.disconnect();
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return <canvas ref={canvasRef} className="al-cursor-trail" aria-hidden="true" />;
}
