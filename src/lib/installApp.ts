import { useEffect, useState } from "react";

// "Add to home screen" support. Chrome, Edge and Android fire `beforeinstallprompt`
// once, early, on whatever page the visitor lands on, so we catch it at import time
// (main.tsx imports this file) and hand it to any component that asks later.
// Safari has no such event: iPhone users follow the drawn steps instead.

type InstallPrompt = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: "accepted" | "dismissed" }> };

let deferred: InstallPrompt | null = null;
const listeners = new Set<() => void>();
const notify = () => listeners.forEach((fn) => fn());

if (typeof window !== "undefined") {
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault(); // keep the browser's mini-bar quiet; we offer our own button
    deferred = e as InstallPrompt;
    notify();
  });
  window.addEventListener("appinstalled", () => { deferred = null; notify(); });
}

export type Platform = "ios" | "android" | "desktop";

export function detectPlatform(): Platform {
  if (typeof navigator === "undefined") return "desktop";
  const ua = navigator.userAgent;
  // iPadOS reports itself as a Mac; touch points give it away.
  if (/iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)) return "ios";
  if (/Android/.test(ua)) return "android";
  return "desktop";
}

/** True when the site is already running from the home screen / as an installed app. */
export function isInstalled(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia?.("(display-mode: standalone)").matches || (navigator as Navigator & { standalone?: boolean }).standalone === true;
}

/** The browser's one-tap install, when it offers one. `install` resolves true if accepted. */
export function useInstallPrompt() {
  const [, tick] = useState(0);
  useEffect(() => {
    const fn = () => tick((n) => n + 1);
    listeners.add(fn);
    return () => { listeners.delete(fn); };
  }, []);
  const install = async () => {
    if (!deferred) return false;
    const prompt = deferred;
    deferred = null;
    await prompt.prompt();
    const { outcome } = await prompt.userChoice;
    notify();
    return outcome === "accepted";
  };
  return { canInstall: !!deferred, install };
}
