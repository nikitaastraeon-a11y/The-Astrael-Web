import type { ReactNode } from "react";
import FreshPage from "@/components/FreshPage";

// Full-screen skies draw their own glass Navbar and have no footer.
export default function ImmersiveLayout({ children }: { children: ReactNode }) {
  return <FreshPage>{children}</FreshPage>;
}
