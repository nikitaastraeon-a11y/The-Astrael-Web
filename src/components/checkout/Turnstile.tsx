import { useEffect, useRef } from "react";
import { useTheme } from "next-themes";
import { TURNSTILE_SITE_KEY } from "@/lib/env";

interface TurnstileApi {
  render: (el: HTMLElement, options: Record<string, unknown>) => string;
  remove: (id: string) => void;
  reset: (id: string) => void;
}
declare global { interface Window { turnstile?: TurnstileApi } }

const SCRIPT = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
let loading: Promise<TurnstileApi> | null = null;
/** Loads Cloudflare's script once, only on pages that show the widget. */
function loadTurnstile(): Promise<TurnstileApi> {
  if (window.turnstile) return Promise.resolve(window.turnstile);
  loading ??= new Promise((resolve, reject) => {
    const el = document.createElement("script");
    el.src = SCRIPT;
    el.async = true;
    el.onload = () => (window.turnstile ? resolve(window.turnstile) : reject(new Error("Turnstile did not load")));
    el.onerror = () => { loading = null; reject(new Error("Turnstile did not load")); };
    document.head.appendChild(el);
  });
  return loading;
}

/** Cloudflare Turnstile. Calls onToken with a token once the visitor passes, and with "" when it expires. */
export function Turnstile({ onToken, resetKey = 0 }: { onToken: (token: string) => void; resetKey?: number }) {
  const box = useRef<HTMLDivElement>(null);
  const widget = useRef<string | null>(null);
  const callback = useRef(onToken);
  callback.current = onToken;
  const { resolvedTheme } = useTheme();

  useEffect(() => {
    if (!TURNSTILE_SITE_KEY || !box.current) return;
    let live = true;
    loadTurnstile().then((api) => {
      if (!live || !box.current) return;
      widget.current = api.render(box.current, {
        sitekey: TURNSTILE_SITE_KEY,
        theme: resolvedTheme === "dark" ? "dark" : "light",
        callback: (token: string) => callback.current(token),
        "expired-callback": () => callback.current(""),
        "error-callback": () => callback.current(""),
      });
    }).catch(() => callback.current(""));
    return () => {
      live = false;
      if (widget.current) window.turnstile?.remove(widget.current);
      widget.current = null;
    };
  }, [resolvedTheme]);

  useEffect(() => {
    if (resetKey && widget.current) window.turnstile?.reset(widget.current);
  }, [resetKey]);

  if (!TURNSTILE_SITE_KEY) return null;
  return <div ref={box} className="al-turnstile" />;
}
