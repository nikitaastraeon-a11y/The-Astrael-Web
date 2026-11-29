// Print sizes for the astrocartography poster.
// A-series paper in millimetres (portrait). Landscape swaps W/H. Square uses
// the long edge. Pixel dimensions are computed at a chosen DPI (300 for print).

import type { OrientationId } from "./themes";

export interface PaperSize {
  id: string;
  name: string;
  /** portrait millimetres */
  wmm: number;
  hmm: number;
}

export const PAPER_SIZES: PaperSize[] = [
  { id: "A1", name: "A1", wmm: 594, hmm: 841 },
  { id: "A2", name: "A2", wmm: 420, hmm: 594 },
  { id: "A3", name: "A3", wmm: 297, hmm: 420 },
  { id: "A4", name: "A4", wmm: 210, hmm: 297 },
];

export const DPI = 300;
const MM_PER_INCH = 25.4;

export interface ResolvedSize {
  /** final millimetres after orientation */
  wmm: number;
  hmm: number;
  /** final pixels at DPI */
  wpx: number;
  hpx: number;
  aspect: number; // w / h
}

export function resolveSize(size: PaperSize, orientation: OrientationId, dpi = DPI): ResolvedSize {
  let wmm = size.wmm;
  let hmm = size.hmm;
  if (orientation === "landscape") {
    wmm = size.hmm;
    hmm = size.wmm;
  } else if (orientation === "square") {
    const s = Math.max(size.wmm, size.hmm);
    wmm = s;
    hmm = s;
  }
  const wpx = Math.round((wmm / MM_PER_INCH) * dpi);
  const hpx = Math.round((hmm / MM_PER_INCH) * dpi);
  return { wmm, hmm, wpx, hpx, aspect: wmm / hmm };
}
