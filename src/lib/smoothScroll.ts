import Lenis from "lenis";

/**
 * Site-wide smooth scroll. Lenis interpolates the actual window scroll
 * position on a rAF loop instead of jumping frame-to-frame with the wheel
 * delta, which is the "floaty" feel of Apple/Linear-style sites.
 *
 * Deliberately NOT scroll-jacking: Lenis's default wrapper is `window`, so it
 * still calls the real `window.scrollTo` every frame — native `scroll`
 * events keep firing normally, the scrollbar stays truthful, and anything
 * already listening to `window.scrollY` (CosmicScroll's parallax) needs no
 * changes. It only smooths the motion between input and position.
 *
 * Respects prefers-reduced-motion: skipped entirely when set, including if
 * the user toggles the OS setting mid-session, and vestibular disorders are
 * a real accessibility harm this must not risk.
 */

let lenis: Lenis | null = null;
let rafId = 0;

const raf = (time: number) => {
  lenis?.raf(time);
  rafId = requestAnimationFrame(raf);
};

const start = () => {
  if (lenis) return;
  lenis = new Lenis({
    duration: 1.05,
    easing: (t: number) => 1 - Math.pow(1 - t, 3), // ease-out cubic
    smoothWheel: true,
    touchMultiplier: 1, // native feel on touch — no smoothing fight with OS momentum scroll
  });
  rafId = requestAnimationFrame(raf);
};

const stop = () => {
  if (rafId) cancelAnimationFrame(rafId);
  rafId = 0;
  lenis?.destroy();
  lenis = null;
};

export const initSmoothScroll = (): (() => void) => {
  const query = window.matchMedia("(prefers-reduced-motion: reduce)");

  const sync = () => (query.matches ? stop() : start());
  sync();
  query.addEventListener("change", sync);

  return () => {
    query.removeEventListener("change", sync);
    stop();
  };
};

/** Smooth-scroll to a hash target through Lenis when it's active, so an
 * anchor jump doesn't fight the rAF loop; falls back to native
 * scrollIntoView when reduced motion has disabled Lenis. */
export const scrollToHash = (target: string | HTMLElement) => {
  if (lenis) {
    lenis.scrollTo(target, { offset: -8 });
    return;
  }
  const el = typeof target === "string" ? document.querySelector(target) : target;
  el?.scrollIntoView({ behavior: "smooth" });
};
