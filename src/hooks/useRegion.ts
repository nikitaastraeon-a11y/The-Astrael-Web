import { useEffect, useState } from "react";
import { detectRegion, initialRegion, type Region } from "@/lib/commerce";

/** The visitor's pricing region. Starts from the cached/browser guess, then the IP lookup. */
export function useRegion(): Region {
  const [region, setRegion] = useState<Region>(initialRegion);
  useEffect(() => {
    let live = true;
    detectRegion().then((r) => { if (live) setRegion(r); });
    const sync = (e: Event) => { if ((e as CustomEvent).detail === "geo") setRegion(initialRegion()); };
    window.addEventListener("astrael:store", sync);
    return () => { live = false; window.removeEventListener("astrael:store", sync); };
  }, []);
  return region;
}
