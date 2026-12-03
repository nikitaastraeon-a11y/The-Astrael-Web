"use client";
import { useEffect, useState, useSyncExternalStore } from "react";

// Pages are rendered to HTML at build time. Anything that reads the clock, the locale or the
// browser's storage during render would differ between that HTML and the first browser render
// (a hydration mismatch). These hooks give both sides the same value first, then the real one.

/** The moment `next build` ran: what the server HTML (and the hydrating browser) sees as "now". */
export const BUILD_TIME = new Date(process.env.NEXT_PUBLIC_BUILD_TIME || 0);

let current = BUILD_TIME;
const listeners = new Set<() => void>();
let timer: ReturnType<typeof setInterval> | undefined;
const tick = () => { current = new Date(); listeners.forEach((l) => l()); };
const subscribe = (listener: () => void) => {
  listeners.add(listener);
  if (listeners.size === 1) { tick(); timer = setInterval(tick, 30_000); }
  return () => { listeners.delete(listener); if (!listeners.size) clearInterval(timer); };
};

/** The current time, refreshed every 30 seconds. Build time on the server and while hydrating. */
export function useNow(): Date {
  return useSyncExternalStore(subscribe, () => current, () => BUILD_TIME);
}

/** False on the server and while hydrating, true afterwards: gate locale- or storage-dependent output on it. */
export function useHydrated(): boolean {
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => setHydrated(true), []);
  return hydrated;
}
