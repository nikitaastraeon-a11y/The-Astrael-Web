import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { etsyListings } from "@/data/etsySnapshot";
import { FOUNDERS } from "@/data/founders";
import { formatPrice, letterPlans } from "@/lib/commerce";
import { useRegion } from "@/hooks/useRegion";
import AstrologyExplainer from "./AstrologyExplainer";

// The home page sections below the fold. Each one answers one question a first-time
// visitor has, in the order they tend to ask it. Copy only states what the site does.

/* What is The Astrael? Comprehension, in three plain parts. */
const PILLARS = [
  { n: "01", title: "Calculated", text: "Your chart is computed from the exact minute and place you were born, never a sun-sign template." },
  { n: "02", title: "Read by a person", text: "Nikita reads every personal chart herself, with Western and Vedic astrology side by side." },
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

/* Astrology, simply: what it is, Western vs Vedic, how it differs from tarot, and that we read both,
   then the calculation facts in one slim row. */
const METHOD = [
  { title: "Astronomical positions", text: "Planets are placed with the Swiss Ephemeris, a high-precision astronomical model, not rounded tables." },
  { title: "Both zodiacs", text: "The tropical zodiac for Western astrology, and the sidereal zodiac with the Lahiri ayanamsa for Vedic." },
  { title: "Your real birth time", text: "Time zones and daylight saving are resolved for the date and place you were born, including historic rule changes." },
  { title: "Timing, not just traits", text: "Vimshottari dasha periods and transits show which themes are active in your life now, with dates." },
];
export function MethodSection() {
  return (
    <section className="al-section" aria-labelledby="method-title">
      <header className="al-section-head">
        <p className="al-eyebrow">Astrology, simply</p>
        <h2 id="method-title">Western and Vedic, read together.</h2>
        <p className="al-section-lede">Two traditions, one sky. Here is the short version of how they differ, and why we use both for you.</p>
      </header>
      <AstrologyExplainer />
      <p className="al-label al-method-title">How your sky is calculated</p>
      <ul className="al-method-list al-method-list--row">
        {METHOD.map((m) => <li key={m.title}><h3>{m.title}</h3><p>{m.text}</p></li>)}
      </ul>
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
    a: "Western horoscopes use the tropical zodiac; Vedic astrology uses the sidereal zodiac, which follows the actual stars. The two are about 24° apart, so many people find their Vedic Sun and Moon one sign earlier. We show you both, so nothing you already know is lost.",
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

/* Contact: pick a topic, write a line, and it opens your own mail app with everything filled in.
   No backend yet, so nothing is stored; the copy button covers browsers without a mail app. */
export const CONTACT_EMAIL = "nikita@theastrael.com";

const TOPICS = [
  { id: "reading", label: "A reading or order", hint: "Include your order number if you have one, and we’ll find it quickly." },
  { id: "letters", label: "Letters membership", hint: "Questions about plans, changing your details, or pausing a month." },
  { id: "birth-time", label: "My birth time", hint: "Not sure of the time? Tell us what you know and where it came from." },
  { id: "app", label: "The app", hint: "Ideas, early access, or something you’d love the app to do." },
  { id: "together", label: "Working together", hint: "Press, collaborations, wholesale prints or events." },
  { id: "other", label: "Something else", hint: "Anything at all. A real person reads every message." },
];

export function ContactSection() {
  const [topicId, setTopicId] = useState(TOPICS[0].id);
  const [sent, setSent] = useState(false);
  const [copied, setCopied] = useState(false);
  const topic = TOPICS.find((t) => t.id === topicId) ?? TOPICS[0];

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const f = new FormData(event.currentTarget);
    const name = String(f.get("name") ?? "").trim();
    const email = String(f.get("email") ?? "").trim();
    const message = String(f.get("message") ?? "").trim();
    const subject = `${topic.label}${name ? ` from ${name}` : ""}`;
    const body = `${message}\n\n${name}${email ? `\n${email}` : ""}`;
    window.location.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    setSent(true);
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(CONTACT_EMAIL);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <section className="al-section" id="contact" aria-labelledby="contact-title">
      <div className="al-contact">
        <header>
          <p className="al-eyebrow">Contact us</p>
          <h2 id="contact-title">Write to us. A person reads it.</h2>
          <p className="al-section-lede">Nikita and Rounak answer every message themselves, usually within two days.</p>
          <dl className="al-contact-facts">
            <div><dt className="al-label">Email</dt><dd><a className="al-link" href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a></dd></div>
            <div><dt className="al-label">Replies</dt><dd>Within two days, Monday to Saturday</dd></div>
          </dl>
        </header>

        <div className="al-contact-card">
          {sent ? (
            <div role="status" className="al-contact-done">
              <p className="al-label">Almost there</p>
              <h3>Your mail app should be open with your message.</h3>
              <p>Press send there and it reaches us. If nothing opened, copy our address and write from any inbox.</p>
              <div className="al-actions">
                <button type="button" className="al-btn al-ghost" onClick={copy}>{copied ? "Copied" : "Copy email address"}</button>
                <button type="button" className="al-link" onClick={() => setSent(false)}>Write another message</button>
              </div>
            </div>
          ) : (
            <form className="al-form" onSubmit={submit}>
              <fieldset className="al-contact-topics">
                <legend className="al-label">What’s it about?</legend>
                <div className="al-chips">
                  {TOPICS.map((t) => (
                    <button key={t.id} type="button" aria-pressed={t.id === topicId} onClick={() => setTopicId(t.id)}>{t.label}</button>
                  ))}
                </div>
                <small aria-live="polite">{topic.hint}</small>
              </fieldset>
              <div className="al-contact-row">
                <label>Your name<input name="name" autoComplete="name" required /></label>
                <label>Your email<input name="email" type="email" autoComplete="email" required /></label>
              </div>
              <label>Your message<textarea name="message" rows={5} required placeholder="Write as much or as little as you like." /></label>
              <button className="al-btn" type="submit">Write to us</button>
              <small>This opens your own mail app with your message ready to send. Nothing is stored on this site.</small>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
