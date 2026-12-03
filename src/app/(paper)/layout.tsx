import type { ReactNode } from "react";
import PaperShell from "@/components/PaperShell";

export default function PaperLayout({ children }: { children: ReactNode }) {
  return <PaperShell>{children}</PaperShell>;
}
