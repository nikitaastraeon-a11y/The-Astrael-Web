import { useState } from "react";
import { initialRegion, type Region } from "@/lib/commerce";

/** Keep one pricing region throughout the visit and payment flow. */
export function useRegion(): Region {
  return useState(initialRegion)[0];
}
