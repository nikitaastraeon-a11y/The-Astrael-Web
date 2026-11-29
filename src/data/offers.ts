/* Every standalone sales page (src/pages/ReadingCheckout.tsx) is one entry
   here. Adding a second product is a new object plus nothing else: the page,
   the checkout card, the edge function and the emails are all driven by this
   file.

   EDIT ME: price, delivery window and copy are the only things you normally
   need to touch. */

export type Offer = {
  slug: string;
  /** Small line above the big title. */
  kicker: string;
  /** The big display title. Kept short; it is set very large. */
  title: string;
  /** One-line italic promise under the title. */
  tagline: string;
  /** Price in whole rupees. Drives the amount encoded in the UPI QR. */
  priceInr: number;
  /** Struck-through anchor price, or null for none. */
  compareAtInr: number | null;
  /** Shown as "Delivered within ___". */
  delivery: string;
  /** Bullets under "What's included". **bold** is supported. */
  includes: string[];
  /** Long-form body, rendered as centred editorial blocks. **bold** is supported. */
  body: { heading?: string; paragraphs: string[] }[];
  /** Big pull-quote statement near the bottom, one line per array entry. */
  statement: string[];
  faq: { q: string; a: string }[];
};

export const OFFERS: Record<string, Offer> = {
  blueprint: {
    slug: "blueprint",
    kicker: "Astraeon",
    title: "THE BLUEPRINT",
    tagline: "Your birth chart, read properly, written for a sceptic.",
    priceInr: 3999,
    compareAtInr: 5999,
    delivery: "seven days",
    includes: [
      "A **60+ page personal report** built from your exact birth moment, computed from real ephemeris data rather than a template.",
      "**Vedic and Western side by side**, told apart instead of blended, so you can see where the two systems agree and where they do not.",
      "**Your timing chapter**: the dasha periods and transits that actually apply to the next few years, with dates.",
      "**No fear, no flattery.** Every claim is traced back to a placement you can check.",
    ],
    body: [
      {
        heading: "Who this is for",
        paragraphs: [
          "People who find astrology interesting but have never seen it done rigorously. If you have only ever read sun sign horoscopes, this will look nothing like that.",
          "I work from the actual positions of the planets at the minute you were born. Nothing in your report is written before I see your chart.",
        ],
      },
      {
        heading: "How it works",
        paragraphs: [
          "You fill the form, pay, and send the payment screenshot. I compute your chart, read it, and write the report by hand.",
          "It arrives as a PDF in your inbox. If your birth time is uncertain, tell me in the form and I will work with the range instead of pretending to a precision I do not have.",
        ],
      },
    ],
    statement: ["Most astrology tells you", "what you want to hear.", "This tells you what", "the chart actually says."],
    faq: [
      {
        q: "What if I don't know my exact birth time?",
        a: "Give me the closest you have and say where it came from, a birth certificate, a parent's memory, or a guess. I will tell you which parts of the reading are safe at that level of precision and which are not.",
      },
      {
        q: "How long does it take?",
        a: "Seven days from the moment your payment is confirmed. Each report is written by hand, so it is not instant.",
      },
      {
        q: "Can I get a refund?",
        a: "Once the report is written it cannot be unwritten, so there are no refunds after delivery. If you change your mind before I start, message me and you get your money back in full.",
      },
      {
        q: "Is this a subscription?",
        a: "No. One payment, one report, no recurring charges.",
      },
    ],
  },
};

export function getOffer(slug: string | undefined): Offer | undefined {
  return slug ? OFFERS[slug] : undefined;
}

export function formatInr(amount: number): string {
  return `₹${amount.toLocaleString("en-IN")}`;
}
