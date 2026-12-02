import { Link } from "react-router-dom";
import { etsyListings } from "@/data/etsySnapshot";
import { FOUNDERS } from "@/data/founders";
import { formatPrice, letterPlans } from "@/lib/commerce";
import { useRegion } from "@/hooks/useRegion";

// The home page sections below the fold. Each one answers one question a first-time
// visitor has, in the order they tend to ask it. Copy only states what the site does.

/* What is The Astrael? Comprehension, in three plain parts. */
const PILLARS = [
  { n: "01", title: "Calculated", text: "Your chart is computed from the exact minute and place you were born, never a sun-sign template." },
  { n: "02", title: "Read by a person", text: "Nikita reads every personal chart herself, using classical Vedic methods." },
  { n: "03", title: "Made to keep", text: "Your sky becomes readings, monthly letters and artwork you can return to." },
];

export function WhatIsAstrael() {
  return (
    <section className="al-section" aria-labelledby="what-title">
      <header className="al-section-head">
        <p className="al-eyebrow">What is The Astrael?</p>
        <h2 id="what-title">Vedic astrology, done carefully and made personal.</h2>
        <p className="al-section-lede">The Astrael is a small astrology studio run by Nikita, an astrologer, and Rounak, a developer. We start from the real sky at the moment you were born.</p>
      </header>
      <ol className="al-pillars">
        {PILLARS.map((p) => (
          <li key={p.n}>
            <span className="al-num">{p.n}</span>
            <h3>{p.title}</h3>
            <p>{p.text}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

/* Personalized readings: one per life question, linking straight to the product. */
const FEATURED_READINGS = ["4569890930", "4539195849", "4550457951", "4538246361"];

export function ReadingsShowcase() {
  const region = useRegion();
  const items = FEATURED_READINGS.map((id) => etsyListings.find((x) => x.id === id)).filter((x) => !!x);
  return (
    <section className="al-section" aria-labelledby="readings-title">
      <header className="al-section-head al-section-head--row">
        <div>
          <p className="al-eyebrow">Personal readings</p>
          <h2 id="readings-title">Your chart, read by Nikita.</h2>
          <p className="al-section-lede">Written from your own birth details and sent to your email. Pick the question that matters most right now.</p>
        </div>
        <Link className="al-link" to="/shop">See all readings</Link>
      </header>
      <ul className="al-readings">
        {items.map((item) => (
          <li key={item.id}>
            <Link to={"/shop/" + item.id} className="al-product">
              <img loading="lazy" src={item.imageUrl} alt="" onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = "/logo.svg"; }} />
              <small>{item.category}</small>
              <h3>{item.title}</h3>
              <p>{item.description}</p>
              <strong className="al-num">{formatPrice(item.priceUsd, region)}</strong>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

/* Letters: the recurring membership, with its three plans and real prices. */
const PLAN_NAMES: Record<string, { name: string; line: string }> = {
  "letters-monthly": { name: "Monthly letter", line: "A personal letter, your timing calendar and the month’s print." },
  "letters-weekly": { name: "Weekly letters", line: "Everything monthly, plus a letter for each week ahead." },
  "letters-nikita": { name: "Letters + Nikita", line: "Everything weekly, plus three personal questions a month." },
};

export function LettersTeaser() {
  const region = useRegion();
  return (
    <section className="al-section" aria-labelledby="letters-home-title">
      <div className="al-letters-home">
        <header>
          <p className="al-eyebrow">Letters from The Astrael</p>
          <h2 id="letters-home-title">Your month, written from your own chart.</h2>
          <p className="al-section-lede">Each month Nikita writes you a letter about the weeks ahead, with the days that suit beginnings and the days to keep soft.</p>
          <Link className="al-btn" to="/letters">Explore Letters</Link>
        </header>
        <ul className="al-plans">
          {letterPlans.map((p) => (
            <li key={p.id}>
              <div>
                <h3>{PLAN_NAMES[p.id]?.name}</h3>
                <p>{PLAN_NAMES[p.id]?.line}</p>
              </div>
              <span className="al-num">{formatPrice(p.priceUsd, region)}<small> / month</small></span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* The intelligence behind Astrael: method and why Vedic, for sceptics and Western readers. */
const METHOD = [
  { title: "Astronomical positions", text: "Planets are placed with the Swiss Ephemeris, a high-precision astronomical model, not rounded tables." },
  { title: "The sidereal zodiac", text: "Signs are measured against the stars as they stand today, using the Lahiri ayanamsa, India’s standard." },
  { title: "Your real birth time", text: "Time zones and daylight saving are resolved for the date and place you were born, including historic rule changes." },
  { title: "Timing, not just traits", text: "Vimshottari dasha periods and transits show which themes are active in your life now, with dates." },
];

export function MethodSection() {
  return (
    <section className="al-section" aria-labelledby="method-title">
      <header className="al-section-head">
        <p className="al-eyebrow">The intelligence behind The Astrael</p>
        <h2 id="method-title">How your sky is calculated.</h2>
      </header>
      <div className="al-method">
        <ul className="al-method-list">
          {METHOD.map((m) => <li key={m.title}><h3>{m.title}</h3><p>{m.text}</p></li>)}
        </ul>
        <aside className="al-panel al-why-vedic" aria-labelledby="why-vedic-title">
          <h3 id="why-vedic-title">Why Vedic astrology?</h3>
          <p>Most Western horoscopes use the tropical zodiac, which follows the seasons. Over the centuries it has drifted about 24° from the constellations it is named after.</p>
          <p>Vedic astrology uses the sidereal zodiac, which follows the stars. That is why your Vedic sign is often one sign earlier than the one you know.</p>
          <p>It also adds the 27 nakshatras, finer lunar divisions of the sky, and a timing system that maps the chapters of your life.</p>
        </aside>
      </div>
    </section>
  );
}

/* Meet the founders: two people, one reads the sky, one draws it. */
export function FoundersSection() {
  return (
    <section className="al-section" aria-labelledby="founders-title">
      <header className="al-section-head al-section-head--row">
        <div>
          <p className="al-eyebrow">Meet the founders</p>
          <h2 id="founders-title">One reads the sky. One draws it.</h2>
        </div>
        <Link className="al-link" to="/about">Our story</Link>
      </header>
      <ul className="al-founders">
        {FOUNDERS.map((p) => (
          <li key={p.name}>
            <img src={p.photo} alt={`Portrait of ${p.name}`} loading="lazy" />
            <div>
              <p className="al-eyebrow">{p.role}</p>
              <h3>{p.name}</h3>
              <p>{p.bio}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

/* FAQ, privacy included: answers the doubts that stop a first order. */
const FAQ = [
  {
    q: "What happens to my birth details?",
    a: "The sky preview on this page is calculated in your browser, so nothing you type there is sent or saved. When you order a reading, your details are used only to prepare it. Accounts, orders and waitlist entries are currently kept in this browser.",
  },
  {
    q: "Why is my sign different from the one I know?",
    a: "Western horoscopes use the tropical zodiac; Vedic astrology uses the sidereal zodiac, which follows the actual stars. The two are about 24° apart, so many people find their Vedic Sun and Moon one sign earlier.",
  },
  {
    q: "What if I don’t know my exact birth time?",
    a: "Give the closest time you have and say where it came from. Your Moon and Sun are usually still clear; the rising sign and houses need a time. Nikita will say which parts of a reading are safe at your level of precision, and birth time rectification can narrow it down.",
  },
  {
    q: "Are readings written by a real person?",
    a: "Yes. Nikita reads your chart and writes each reading herself. The tools calculate the sky; the interpretation is hers.",
  },
  {
    q: "Will a reading tell me my future?",
    a: "A reading shows the patterns and timing in your chart, so you can see which themes are active and plan around them. It is not a guarantee of events, and it is never a substitute for medical, legal or financial advice.",
  },
  {
    q: "When is the app coming?",
    a: "We are building it now. People on the waitlist hear first and get early access.",
  },
];

export function FaqSection() {
  return (
    <section className="al-section" aria-labelledby="faq-title">
      <header className="al-section-head">
        <p className="al-eyebrow">Questions</p>
        <h2 id="faq-title">Before you begin.</h2>
      </header>
      <div className="al-faq">
        {FAQ.map((f) => (
          <details key={f.q}>
            <summary>{f.q}</summary>
            <p>{f.a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
