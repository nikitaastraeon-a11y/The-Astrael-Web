"use client";
// A small layer over next/navigation that keeps the call sites of the old react-router
// code (Link, NavLink, Navigate, useNavigate, useLocation, useParams, useSearchParams)
// unchanged. Search params and hash are read from the browser after mount, so a page that
// uses them still renders on the server (no CSR bail-out / Suspense boundary needed).
import NextLink from "next/link";
import { useParams as useNextParams, usePathname, useRouter } from "next/navigation";
import type React from "react";
import {
  createContext, forwardRef, useCallback, useContext, useEffect, useMemo, useSyncExternalStore,
  type AnchorHTMLAttributes, type MouseEvent, type ReactNode,
} from "react";

/* eslint-disable @typescript-eslint/no-explicit-any */

// ─── navigation state (react-router's `state` prop; Next has none) ───
// Kept in sessionStorage so it also survives a full page load (account sub-pages load as a new document).
const STATE_KEY = "astrael.nav-state";
const stash = (to: string, state: unknown) => {
  if (state === undefined) return;
  try { sessionStorage.setItem(STATE_KEY, JSON.stringify({ to: to.split(/[?#]/)[0], state })); } catch { /* private mode */ }
};
const readState = (pathname: string): unknown => {
  try {
    const saved = JSON.parse(sessionStorage.getItem(STATE_KEY) || "null");
    return saved && saved.to === pathname ? saved.state : null;
  } catch { return null; }
};

// ─── the browser's search string and hash, as an external store ───
const subscribe = (fn: () => void) => {
  window.addEventListener("popstate", fn);
  window.addEventListener("astrael:nav", fn);
  return () => { window.removeEventListener("popstate", fn); window.removeEventListener("astrael:nav", fn); };
};
const notifyNav = () => window.dispatchEvent(new Event("astrael:nav"));
const useSearchString = () => { usePathname(); return useSyncExternalStore(subscribe, () => window.location.search, () => ""); };
const useHashString = () => { usePathname(); return useSyncExternalStore(subscribe, () => window.location.hash, () => ""); };

/** Account sub-pages (/dashboard/orders/…) have no static document each: the one /dashboard document serves them all. */
const isDeepDashboard = (to: string) => /^\/dashboard\/[^?#]/.test(to);
/** Inside the account area they navigate with the History API (Next syncs it), so nothing reloads. */
const inDashboard = (to: string) => typeof window !== "undefined" && /^\/dashboard(\/|$|\?)/.test(to) && window.location.pathname.startsWith("/dashboard");
const historyTo = (to: string, replace?: boolean) => {
  window.history[replace ? "replaceState" : "pushState"](null, "", to);
  notifyNav();
};

// ─── params ───
const ParamsContext = createContext<Record<string, string>>({});
/** Provides route params to a subtree (the account pages are one catch-all route). */
export const ParamsProvider = ({ params, children }: { params: Record<string, string>; children: ReactNode }) => (
  <ParamsContext.Provider value={params}>{children}</ParamsContext.Provider>
);
export function useParams<T extends Record<string, string | undefined> = Record<string, string | undefined>>(): T {
  const fromRoute = useNextParams() as Record<string, string | string[]> | null;
  const provided = useContext(ParamsContext);
  return useMemo(() => {
    const out: Record<string, string> = {};
    for (const [key, value] of Object.entries(fromRoute ?? {})) out[key] = Array.isArray(value) ? value.join("/") : decodeURIComponent(value);
    return { ...out, ...provided } as T;
  }, [fromRoute, provided]);
}

// ─── hooks ───
export function useLocation() {
  const pathname = usePathname() ?? "/";
  const search = useSearchString();
  const hash = useHashString();
  return useMemo(
    () => ({ pathname, search, hash, state: (typeof window === "undefined" ? null : readState(pathname)) as any, key: pathname + search }),
    [pathname, search, hash],
  );
}

export function useNavigate() {
  const router = useRouter();
  return useCallback((to: string | number, options?: { replace?: boolean; state?: unknown }) => {
    if (typeof to === "number") { if (to < 0) router.back(); else router.forward(); return; }
    stash(to, options?.state);
    if (inDashboard(to)) return historyTo(to, options?.replace);
    if (isDeepDashboard(to)) { options?.replace ? window.location.replace(to) : window.location.assign(to); return; }
    options?.replace ? router.replace(to) : router.push(to);
    queueMicrotask(notifyNav);
  }, [router]);
}

type ParamsInit = URLSearchParams | string | Record<string, string> | [string, string][];
export function useSearchParams(): [URLSearchParams, (next: ParamsInit | ((prev: URLSearchParams) => ParamsInit), options?: { replace?: boolean }) => void] {
  const search = useSearchString();
  const params = useMemo(() => new URLSearchParams(search), [search]);
  const set = useCallback((next: ParamsInit | ((prev: URLSearchParams) => ParamsInit), options?: { replace?: boolean }) => {
    const prev = new URLSearchParams(window.location.search);
    const value = typeof next === "function" ? next(prev) : next;
    const query = new URLSearchParams(value as any).toString();
    historyTo(window.location.pathname + (query ? "?" + query : "") + window.location.hash, options?.replace);
  }, []);
  return [params, set];
}

// ─── components ───
type To = string;
export interface LinkProps extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href"> {
  to: To; replace?: boolean; state?: unknown; end?: boolean; prefetch?: boolean;
}

export const Link = forwardRef<HTMLAnchorElement, LinkProps>(function Link({ to, replace, state, onClick, onMouseEnter, onFocus, onTouchStart, end: _end, prefetch, ...rest }, ref) {
  const router = useRouter();
  // Next would prefetch every link that scrolls into view (the code of each linked page). Here a page is
  // fetched when the visitor shows intent (hover, focus, touch): still instant on click, far less data.
  const warm = () => { if (!isDeepDashboard(to) && to.startsWith("/")) router.prefetch(to); };
  const intent = {
    onMouseEnter: (e: MouseEvent<HTMLAnchorElement>) => { onMouseEnter?.(e); warm(); },
    onFocus: (e: React.FocusEvent<HTMLAnchorElement>) => { onFocus?.(e); warm(); },
    onTouchStart: (e: React.TouchEvent<HTMLAnchorElement>) => { onTouchStart?.(e); warm(); },
  };
  const handle = (event: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(event);
    if (event.defaultPrevented) return;
    stash(to, state);
    const plain = event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey;
    if (plain && inDashboard(to)) { event.preventDefault(); historyTo(to, replace); return; }
    queueMicrotask(notifyNav);
  };
  // A plain anchor: no prefetch of a document that does not exist. Outside the account area it is a normal page load.
  if (isDeepDashboard(to)) return <a ref={ref} href={to} onClick={handle} onMouseEnter={onMouseEnter} onFocus={onFocus} onTouchStart={onTouchStart} {...rest} />;
  return <NextLink ref={ref} href={to} replace={replace} prefetch={prefetch ?? false} onClick={handle} {...intent} {...rest} />;
});

interface NavLinkProps extends Omit<LinkProps, "className"> { className?: string | ((s: { isActive: boolean; isPending: boolean }) => string) }
/** A link that gets class "active" (and aria-current) when it points at the current page. */
export const NavLink = forwardRef<HTMLAnchorElement, NavLinkProps>(function NavLink({ to, end, className, ...rest }, ref) {
  const pathname = usePathname() ?? "/";
  const path = to.split(/[?#]/)[0].replace(/\/+$/, "") || "/";
  const here = pathname.replace(/\/+$/, "") || "/";
  const isActive = end || path === "/" ? here === path : here === path || here.startsWith(path + "/");
  const base = typeof className === "function" ? className({ isActive, isPending: false }) : className;
  return <Link ref={ref} to={to} end={end} className={[base, isActive ? "active" : ""].filter(Boolean).join(" ") || undefined} aria-current={isActive ? "page" : undefined} {...rest} />;
});

/** Redirects on the client, as soon as it renders. */
export function Navigate({ to, replace = true, state }: { to: To; replace?: boolean; state?: unknown }) {
  const navigate = useNavigate();
  useEffect(() => { navigate(to, { replace, state }); }, [navigate, to, replace, state]);
  return null;
}
