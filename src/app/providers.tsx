"use client";
import type { ReactNode } from "react";
import { ThemeProvider } from "next-themes";
import { AuthProvider } from "@/contexts/AuthContext";
import SmoothScroll from "@/components/SmoothScroll";
import StarCursor from "@/components/sky/StarCursor";
import ArtworkCheckoutHost from "@/components/checkout/ArtworkCheckoutHost";
import RouteErrorBoundary from "@/components/RouteErrorBoundary";
import "@/lib/installApp";

// Everything that wraps every page: theme, account, smooth scroll, the artwork checkout dialog.
export default function Providers({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem storageKey="the-astrael-theme" disableTransitionOnChange>
      <SmoothScroll />
      <StarCursor />
      <AuthProvider>
        <ArtworkCheckoutHost />
        <RouteErrorBoundary>{children}</RouteErrorBoundary>
      </AuthProvider>
    </ThemeProvider>
  );
}
