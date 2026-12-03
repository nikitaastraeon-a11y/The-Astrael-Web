import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import Script from "next/script";
import { SITE_URL } from "@/lib/env";
import Providers from "./providers";
import "@/index.css";
import "@/styles/astrael.css";
import "@/styles/studio.css";
import "@/styles/soft.css";

const FONTS = "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;0,600;0,700;1,300;1,400;1,500&family=Space+Mono:wght@400;700&family=Space+Grotesk:wght@300;400;500;600;700&family=Great+Vibes&display=swap";

export const metadata: Metadata = {
  metadataBase: SITE_URL ? new URL(SITE_URL) : undefined,
  applicationName: "The Astrael",
  authors: [{ name: "The Astrael" }],
  manifest: "/manifest.webmanifest",
  icons: { icon: { url: "/logo.svg", type: "image/svg+xml" }, apple: "/icons/apple-touch-icon.png" },
  appleWebApp: { capable: true, title: "Astrael", statusBarStyle: "default" },
  other: { "mobile-web-app-capable": "yes" },
};
export const viewport: Viewport = { themeColor: "#203452", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    // suppressHydrationWarning: next-themes sets the "dark" class on <html> before first paint.
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link rel="preconnect" href="https://i.etsystatic.com" />
        {/* Web fonts never block the first paint: the stylesheet is added by script (not render-blocking);
            text shows in the system font until they arrive (display=swap). */}
        <link rel="preload" as="style" href={FONTS} />
        {/* next/script, not a bare <script>: React warns about raw script tags it renders on the client. */}
        <Script id="load-fonts" strategy="beforeInteractive">
          {`(function(){var l=document.createElement("link");l.rel="stylesheet";l.href=${JSON.stringify(FONTS)};document.head.appendChild(l)})()`}
        </Script>
        <noscript><link rel="stylesheet" href={FONTS} /></noscript>
      </head>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
