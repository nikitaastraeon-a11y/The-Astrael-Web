"use client";
import type { ReactNode } from "react";
import Navbar from "@/components/Navbar";
import FooterSection from "@/components/FooterSection";
import InstallAppNudge from "@/components/InstallAppNudge";
import FreshPage from "@/components/FreshPage";

// Paper pages: shared Navbar + footer. A page inside must never render its own <Navbar />
// or its own palette.
export default function PaperShell({ children }: { children: ReactNode }) {
  return (
    <>
      <Navbar />
      <FreshPage>{children}</FreshPage>
      <FooterSection />
      <InstallAppNudge />
    </>
  );
}
