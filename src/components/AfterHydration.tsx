"use client";
import type { ReactNode } from "react";
import { useHydrated } from "@/hooks/useNow";

/**
 * Renders `children` only in the browser, after hydration. For pages whose whole content is
 * "now" (today's sky, the moon calendar) or the visitor's own clock and timezone: the static HTML
 * could only show the moment of the build, which would be wrong and would not hydrate.
 */
export default function AfterHydration({ children, fallback = null }: { children: ReactNode; fallback?: ReactNode }) {
  return useHydrated() ? <>{children}</> : <>{fallback}</>;
}
