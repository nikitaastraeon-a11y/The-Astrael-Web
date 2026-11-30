// The Museum: every keepsake studio, in one list.
// The Museum page shows all of them. A piece with a `feature` also rotates through
// the home page showcase, so a new studio only needs an entry here (and its
// preview at public/museum/<slug>.webp) to appear in both places.

export type Exhibit = {
  slug: string;          // route (/<slug>) and preview image (/museum/<slug>.webp)
  title: string;
  copy: string;          // one line for the Museum grid
  feature?: {
    headline: string;    // a personal moment, in plain words
    lede: string;
    cta: string;
    href?: string;       // defaults to /<slug>
    alt: string;
  };
};

export const exhibits: Exhibit[] = [
  {
    slug: "our-story", title: "Our Story", copy: "The sky of the night you met.",
    feature: {
      headline: "See the sky on the night you met.",
      lede: "Pick the date and the Moon appears as it was, together with the moments that followed, on one print.",
      cta: "Choose your date", href: "/our-story#dates",
      alt: "Our Story keepsake showing the Moon on a couple’s milestone dates",
    },
  },
  {
    slug: "birth-sky", title: "Birth Sky", copy: "The stars above your birthplace at your first breath.",
    feature: {
      headline: "The stars above your first breath.",
      lede: "The sky that was overhead where and when you were born, drawn as a print to keep.",
      cta: "Design your birth sky",
      alt: "Birth Sky print showing the stars over a birthplace",
    },
  },
  {
    slug: "first-sky", title: "First Sky", copy: "A keepsake of the night a child arrived.",
    feature: {
      headline: "The night your child arrived.",
      lede: "A keepsake of the sky on the night they were born, to hang in their room or give as a gift.",
      cta: "Make a First Sky",
      alt: "First Sky keepsake for a newborn",
    },
  },
  {
    slug: "moon-phase", title: "Moon Phase", copy: "A lunar portrait of any date that matters.",
    feature: {
      headline: "The Moon on the day that mattered.",
      lede: "A wedding, a birthday, a beginning. See the Moon exactly as it was, and keep it.",
      cta: "Choose a date",
      alt: "Moon Phase print of a chosen date",
    },
  },
  {
    slug: "family-sky", title: "Family Sky", copy: "Every birth sky in your family on one page.",
    feature: {
      headline: "Your whole family, under one sky.",
      lede: "Every birth sky in your family gathered on a single page, for the wall or as a gift.",
      cta: "Gather your family",
      alt: "Family Sky print with several birth skies",
    },
  },
  {
    slug: "synastry", title: "Synastry", copy: "Two charts drawn together as one artwork.",
    feature: {
      headline: "Two charts, drawn as one.",
      lede: "Your chart and theirs, woven together into a single artwork about how you meet.",
      cta: "Pair two charts",
      alt: "Synastry artwork combining two birth charts",
    },
  },
  { slug: "zodiac-poster", title: "Zodiac Poster", copy: "Your sign drawn as a constellation print." },
  { slug: "chart-studio", title: "Vedic Chart Print", copy: "Your Vedic chart drawn as an art print." },
  { slug: "astro-poster", title: "Astrocartography Poster", copy: "Turn your planetary lines into a printable world map." },
  { slug: "astrocartography", title: "Astrocartography Map", copy: "Where your planets cross the map." },
  { slug: "aura-studio", title: "Aura Studio", copy: "A portrait in the colours of your chart." },
];

export const featuredExhibits = exhibits.filter(e => e.feature);
