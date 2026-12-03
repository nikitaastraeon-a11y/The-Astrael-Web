import { useEffect, useState, type ComponentType } from "react";
import type { ArtCheckout } from "@/lib/commerce";

type Dialog = ComponentType<{ initial?: ArtCheckout | null }>;

/**
 * Waits for the first artwork purchase request, then loads checkout (its own chunk) and
 * hands it that request. Keeps checkout code out of every page that never sells artwork.
 */
export default function ArtworkCheckoutHost() {
  const [first, setFirst] = useState<ArtCheckout | null>(null);
  const [Checkout, setCheckout] = useState<Dialog | null>(null);
  useEffect(() => {
    if (Checkout) return; // From here on, the loaded dialog listens for requests itself.
    const open = (event: Event) => {
      const request = (event as CustomEvent<ArtCheckout>).detail;
      setFirst(request);
      import("@/pages/Checkout")
        .then((m) => setCheckout(() => m.ArtworkCheckout))
        .catch(() => request.finish(false));
    };
    window.addEventListener("astrael:art-checkout", open);
    return () => window.removeEventListener("astrael:art-checkout", open);
  }, [Checkout]);
  return Checkout ? <Checkout initial={first} /> : null;
}
