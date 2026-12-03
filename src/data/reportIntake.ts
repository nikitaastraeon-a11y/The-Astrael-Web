// What Nikita needs for each report beyond the buyer's own birth details.
// Keyed by Etsy listing id; intakeFor() also accepts a product slug.
import { findProduct } from "../lib/catalog";

export interface IntakePrompt { label: string; placeholder: string; required: boolean }
export interface Intake { partner?: boolean; prompt?: IntakePrompt }

const BY_ID: Record<string, Intake> = {
  // Synastry Reading: two charts compared.
  "4538415737": { partner: true },
  // Ask a Question
  "4538831473": { prompt: { label: "Your question for Nikita", placeholder: "For example: Is the coming year a good time to change careers?", required: true } },
  // Birth Time Rectification
  "4596747875": { prompt: { label: "Major life events, with dates", placeholder: "For example: Moved to London, June 2015. Married, 3 February 2019. First job, August 2012.", required: true } },
  // Astrocartography Atlas
  "4537616717": { prompt: { label: "Places you are considering (optional)", placeholder: "For example: Lisbon, Bangalore, Toronto", required: false } },
};

export const intakeFor = (key: string): Intake => BY_ID[findProduct(key)?.etsyId ?? key] ?? {};
