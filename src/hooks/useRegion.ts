"use client";
import { useEffect, useState } from "react";
import { initialRegion, useLocalNumberFormat, type Region } from "@/lib/commerce";

/**
 * The pricing region, kept throughout the visit and payment flow. The static HTML (and the first
 * browser render, which must match it) is in US dollars, the catalogue's own prices; the visitor's
 * region and number format apply right after the page has hydrated.
 */
export function useRegion(): Region {
  const [state, setState] = useState<{ region: Region; ready: boolean }>({ region: "US", ready: false });
  useEffect(() => {
    useLocalNumberFormat();
    setState((previous) => (previous.ready ? previous : { region: initialRegion(), ready: true }));
  }, []);
  return state.region;
}
