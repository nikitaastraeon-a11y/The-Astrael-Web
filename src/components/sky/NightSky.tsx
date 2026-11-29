import { useEffect, useRef } from "react";
import Grain from "./Grain";

// "Under a Thousand Stars": a dusty blue night with a painted Milky Way, film grain,
// twinkling bright stars, a slow timelapse rotation and tree silhouettes.
// Ported from The Astrael/night-sky.html so any section can sit under it.

interface Twinkle { x: number; y: number; radius: number; tint: string; phase: number; speed: number }

function hash(x: number, y: number) { const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return n - Math.floor(n); }
function noise(x: number, y: number) {
  const ix = Math.floor(x), iy = Math.floor(y);
  let u = x - ix, v = y - iy;
  u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v);
  return (hash(ix, iy) * (1 - u) + hash(ix + 1, iy) * u) * (1 - v) + (hash(ix, iy + 1) * (1 - u) + hash(ix + 1, iy + 1) * u) * v;
}
const fbm = (x: number, y: number) => noise(x, y) * .54 + noise(x * 2, y * 2) * .27 + noise(x * 4, y * 4) * .13 + noise(x * 8, y * 8) * .06;

export default function NightSky({ trees = true, timelapse = true, density = 1 }: { trees?: boolean; timelapse?: boolean; density?: number }) {
  const root = useRef<HTMLDivElement>(null);
  const field = useRef<HTMLDivElement>(null);
  const skyCanvas = useRef<HTMLCanvasElement>(null);
  const twinkleCanvas = useRef<HTMLCanvasElement>(null);
  const treeCanvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = root.current!, fieldEl = field.current!, sky = skyCanvas.current!, tw = twinkleCanvas.current!, tr = treeCanvas.current!;
    const twCtx = tw.getContext("2d")!;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let twinkles: Twinkle[] = [], frame = 0, lastDraw = 0, elapsed = 0, previous = 0, onScreen = true, paintedFor = "";
    let seed = 1847;
    const random = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };

    function paint() {
      const W = el.clientWidth, H = el.clientHeight;
      if (!W || !H || paintedFor === `${W}x${H}`) return;
      paintedFor = `${W}x${H}`;
      seed = 1847; twinkles = [];
      // An oversized square covers the box at every angle of rotation.
      const side = Math.ceil(Math.hypot(W, H)) + 12;
      fieldEl.style.width = fieldEl.style.height = `${side}px`;
      const dpr = Math.min(devicePixelRatio || 1, 1.5);
      for (const c of [sky, tw]) { c.width = c.height = Math.round(side * dpr); c.getContext("2d")!.setTransform(dpr, 0, 0, dpr, 0, 0); }
      let ctx = sky.getContext("2d")!;
      const w = side, h = side;
      const base = ctx.createLinearGradient(0, 0, w * .3, h);
      base.addColorStop(0, "#203655"); base.addColorStop(.5, "#2d4569"); base.addColorStop(1, "#405779");
      ctx.fillStyle = base; ctx.fillRect(0, 0, w, h);

      // Layered noise gives irregular galactic dust rather than a straight band.
      const dust = document.createElement("canvas");
      dust.width = 300; dust.height = 300;
      const dc = dust.getContext("2d")!;
      const data = dc.createImageData(dust.width, dust.height);
      for (let y = 0; y < dust.height; y++) for (let x = 0; x < dust.width; x++) {
        const nx = x / dust.width, ny = y / dust.height;
        const axis = .34 + ny * .27 + .035 * Math.sin(ny * 7);
        const wisps = fbm(nx * 13, ny * 16);
        const d = nx - axis + (wisps - .5) * .15;
        const strength = Math.exp(-d * d / .015) * Math.max(0, wisps * .75 + fbm(nx * 29 + 20, ny * 33) * .55 - .28);
        const i = (y * dust.width + x) * 4;
        data.data[i] = 172; data.data[i + 1] = 177; data.data[i + 2] = 195; data.data[i + 3] = strength * 105;
      }
      dc.putImageData(data, 0, 0);
      ctx.drawImage(dust, 0, 0, w, h);

      const count = Math.min(14000, Math.max(1600, Math.round((w * h / 110) * density)));
      for (let i = 0; i < count; i++) {
        const y = random() * h;
        let x = random() * w;
        if (i % 4 === 0) x = (.34 + y / h * .27 + (random() + random() + random() - 1.5) * .24) * w;
        const bright = random();
        const radius = bright > .985 ? .95 + random() * .5 : .22 + Math.pow(random(), 2) * .8;
        const alpha = .13 + random() * (bright > .97 ? .65 : .4);
        const tint = random() > .82 ? "241,232,205" : "215,228,247";
        if (bright > .985 && twinkles.length < 200) twinkles.push({ x, y, radius, tint, phase: i * 2.399, speed: .45 + (i % 11) * .065 });
        if (bright > .93) {
          const glow = ctx.createRadialGradient(x, y, 0, x, y, radius * 3.5);
          glow.addColorStop(0, `rgba(${tint},${alpha * .6})`); glow.addColorStop(1, `rgba(${tint},0)`);
          ctx.fillStyle = glow; ctx.fillRect(x - radius * 3.5, y - radius * 3.5, radius * 7, radius * 7);
        }
        ctx.fillStyle = `rgba(${tint},${alpha})`;
        ctx.beginPath(); ctx.ellipse(x, y, radius * .7, radius * 1.1, .5, 0, Math.PI * 2); ctx.fill();
      }

      tr.width = Math.round(W * dpr); tr.height = Math.round(H * dpr);
      ctx = tr.getContext("2d")!;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (!trees) return;
      // Branches and leaf clusters frame the sky like a view from below.
      ctx.fillStyle = ctx.strokeStyle = "#020708"; ctx.lineCap = "round";
      const unit = Math.min(W, H, 900);
      const leaves = (x: number, y: number, size: number) => {
        for (let i = 0; i < 15; i++) {
          const a = random() * Math.PI * 2, r = Math.sqrt(random()) * size;
          ctx.beginPath();
          ctx.ellipse(x + Math.cos(a) * r, y + Math.sin(a) * r, size * (.13 + random() * .18), size * (.07 + random() * .13), random() * Math.PI, 0, Math.PI * 2);
          ctx.fill();
        }
      };
      const branch = (x: number, y: number, length: number, angle: number, thickness: number, depth: number) => {
        const ex = x + Math.cos(angle) * length, ey = y + Math.sin(angle) * length;
        ctx.lineWidth = thickness;
        ctx.beginPath(); ctx.moveTo(x, y);
        ctx.quadraticCurveTo(x + Math.cos(angle + .12) * length * .55, y + Math.sin(angle + .12) * length * .55, ex, ey);
        ctx.stroke();
        if (depth <= 0) { leaves(ex, ey, unit * (.014 + random() * .016)); return; }
        for (let i = 0; i < 3; i++) branch(ex, ey, length * (.55 + random() * .15), angle + (i - 1) * .55 + (random() - .5) * .4, Math.max(.65, thickness * .53), depth - 1);
        if (depth < 3) leaves(ex, ey, unit * .026);
      };
      branch(W * 1.07, H * .11, unit * .19, -2.65, unit * .032, 5);
      branch(W * 1.08, H * .42, unit * .19, -2.3, unit * .028, 5);
      branch(W * 1.08, H * 1.02, unit * .22, -2.4, unit * .034, 5);
    }

    function animate(time: number) {
      frame = 0;
      if (document.hidden || motion.matches || !onScreen) return;
      if (previous) elapsed += Math.min(time - previous, 80);
      previous = time;
      if (time - lastDraw > 32) {
        // Only the small highlight layer repaints; the dense sky and trees are cached.
        lastDraw = time;
        twCtx.clearRect(0, 0, tw.width, tw.height);
        for (const s of twinkles) {
          const pulse = Math.pow((Math.sin(elapsed / 1000 * s.speed + s.phase) + 1) / 2, 3);
          const r = s.radius * 4;
          const glow = twCtx.createRadialGradient(s.x, s.y, 0, s.x, s.y, r);
          glow.addColorStop(0, `rgba(${s.tint},${pulse * .7})`);
          glow.addColorStop(.25, `rgba(${s.tint},${pulse * .2})`);
          glow.addColorStop(1, `rgba(${s.tint},0)`);
          twCtx.fillStyle = glow; twCtx.fillRect(s.x - r, s.y - r, r * 2, r * 2);
        }
      }
      frame = requestAnimationFrame(animate);
    }
    function sync() {
      cancelAnimationFrame(frame); previous = 0;
      el.classList.toggle("is-still", document.hidden || !onScreen);
      if (motion.matches) twCtx.clearRect(0, 0, tw.width, tw.height);
      else if (!document.hidden && onScreen) frame = requestAnimationFrame(animate);
    }

    let resizeTimer = 0;
    const resize = new ResizeObserver(() => { clearTimeout(resizeTimer); resizeTimer = window.setTimeout(() => { paint(); sync(); }, 150); });
    const visible = new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; sync(); });
    resize.observe(el); visible.observe(el);
    document.addEventListener("visibilitychange", sync);
    motion.addEventListener("change", sync);
    paint(); sync();
    return () => {
      cancelAnimationFrame(frame); clearTimeout(resizeTimer);
      resize.disconnect(); visible.disconnect();
      document.removeEventListener("visibilitychange", sync);
      motion.removeEventListener("change", sync);
    };
  }, [trees, density]);

  return (
    <div ref={root} className={"al-sky al-night" + (timelapse ? " is-timelapse" : "")} aria-hidden="true">
      <div ref={field} className="al-starfield">
        <canvas ref={skyCanvas} />
        <canvas ref={twinkleCanvas} />
      </div>
      <canvas ref={treeCanvas} className="al-trees" />
      <Grain />
    </div>
  );
}
