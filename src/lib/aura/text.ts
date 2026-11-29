/**
 * Text configuration shared by both Aura products.
 *
 * The Card and the Portrait print the same set of lines, so they share one
 * config and one set of defaults derived from the computed signature. Every
 * line can be hidden or rewritten, because a client sometimes wants their
 * initials rather than a full name, or a shop wants its own wordmark.
 *
 * The disclosure line defaults ON deliberately. The rest of the studio treats
 * the honesty of the product as part of the product, not as fine print: the
 * aura colours are a symbolic reading of real astronomy, never a measurement,
 * and a printed artefact that leaves the studio should say so.
 */

import type { AuraSignature } from "./signature";

export interface AuraTextConfig {
  showEyebrow: boolean;
  eyebrow: string;
  showName: boolean;
  name: string;
  showArchetype: boolean;
  archetype: string;
  showBirthLine: boolean;
  birthLine: string;
  showBands: boolean;
  showCode: boolean;
  code: string;
  showChakras: boolean;
  showDisclosure: boolean;
  disclosure: string;
}

export const DISCLOSURE_CARD =
  "SYMBOLIC INTERPRETATION  ·  NOT A MEASURED PHYSICAL FIELD";
export const DISCLOSURE_PORTRAIT =
  "SYMBOLIC AURA PORTRAIT  ·  NOT A PHOTOGRAPH OF A MEASURED FIELD";

/** Sensible starting text for a freshly derived signature. */
export function defaultTextConfig(
  sig: AuraSignature,
  clientName: string,
  birthLine = "",
  kind: "card" | "portrait" = "card",
): AuraTextConfig {
  return {
    showEyebrow: kind === "card",
    eyebrow: "THE ASTRAEL  ·  AURA SIGNATURE",
    showName: true,
    name: clientName,
    showArchetype: true,
    archetype: sig.archetype,
    showBirthLine: kind === "card" && birthLine.length > 0,
    birthLine,
    showBands: true,
    showCode: true,
    code: sig.auraCode,
    // Off by default: at the rim they read as stray marks rather than data.
    // Available for anyone who wants the centre scores on the sheet.
    showChakras: false,
    showDisclosure: true,
    disclosure: kind === "card" ? DISCLOSURE_CARD : DISCLOSURE_PORTRAIT,
  };
}

/** "29 NOVEMBER 2000 · 2:18 AM · PERTH AMBOY, NEW JERSEY" */
export function formatBirthLine(dateStr: string, timeStr: string, place: string): string {
  if (!dateStr) return place.toUpperCase();
  const MONTHS = ["JANUARY", "FEBRUARY", "MARCH", "APRIL", "MAY", "JUNE", "JULY",
    "AUGUST", "SEPTEMBER", "OCTOBER", "NOVEMBER", "DECEMBER"];
  const y = dateStr.slice(0, 4), m = Number(dateStr.slice(5, 7)), d = Number(dateStr.slice(8, 10));
  let t = "";
  if (timeStr) {
    const hh = Number(timeStr.slice(0, 2)), mm = timeStr.slice(3, 5);
    const ampm = hh >= 12 ? "PM" : "AM";
    const h12 = hh % 12 === 0 ? 12 : hh % 12;
    t = `${h12}:${mm} ${ampm}`;
  }
  return [`${d} ${MONTHS[m - 1]} ${y}`, t, place.toUpperCase()]
    .filter(Boolean).join("  ·  ");
}
