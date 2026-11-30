import { useEffect, useState, type MouseEvent } from "react";
import { Link } from "react-router-dom";
import DaySky from "@/components/sky/DaySky";
import Star from "@/components/sky/Star";
import { useRegion } from "@/hooks/useRegion";
import { formatPrice, hasAccess, letterPlans } from "@/lib/commerce";
import { scrollToHash } from "@/lib/smoothScroll";
import "./Letters.css";

// ─────────────────────────────────────────────────────────────────────────────
// Content
// ─────────────────────────────────────────────────────────────────────────────

const RECEIVE = [
  { when: "On the 1st", title: "Your monthly letter", plans: "Every plan",
    body: "A personal letter on the month ahead with your timing calendar: the best days for new beginnings, contracts, money, conversations, purchases, travel and love, plus one or two caution windows." },
  { when: "Every day", title: "Your hora guide", plans: "Every plan",
    body: "The supportive hours of each day, calculated for where you live, so you know when to send the email and when to wait." },
  { when: "Every Saturday", title: "Your week ahead", plans: "Weekly Letters and up",
    body: "A written forecast on love, career and money, with a day by day Action, Steady, Rest guide for Sunday to Saturday." },
  { when: "When it matters", title: "Ask Nikita", plans: "Letters + Nikita",
    body: "Up to three personal questions a month, answered by Nikita directly." },
  { when: "A little extra", title: "Stickers and a sky calendar", plans: "Every plan",
    body: "A sheet of digital celestial stickers and the month’s Vedic sky calendar." },
];

const PLAN_COPY: Record<string, { cadence: string; name: string; blurb: string; includes: string[]; featured?: boolean }> = {
  "letters-monthly": { cadence: "Once a month", name: "The Monthly Letter", blurb: "Your month, mapped before it begins.",
    includes: ["Monthly letter and timing calendar", "Daily hora guide", "Stickers and sky calendar"] },
  "letters-weekly": { cadence: "Every Saturday", name: "Weekly Letters", blurb: "The month, then each week in detail.", featured: true,
    includes: ["Everything in the Monthly Letter", "A written forecast every Saturday", "Day by day Action, Steady, Rest guide"] },
  "letters-nikita": { cadence: "On request", name: "Letters + Nikita", blurb: "For the decisions you want a second view on.",
    includes: ["Everything in Weekly Letters", "Up to 3 personal questions a month", "Answered by Nikita directly"] },
};

// Verbatim excerpts from docs/etsy-reviews.json (reviews of Nikita's readings, not of Letters).
const REVIEWS = [
  { name: "Rachel", text: "The predictions are not vague, but nor are they precise enough to feel unbelievable, the important dates are so helpful to know." },
  { name: "Angie", text: "She gives you practical advice that you can use in your everyday life that align with your chart." },
  { name: "k", text: "She is so genuine and helpful. Even after the reading she answers your question so well." },
];

const STEPS = [
  { title: "Choose your letters", body: "Pick the plan that fits how closely you want to follow your sky. Plans renew monthly, and renewal terms are confirmed at checkout." },
  { title: "Share your birth details", body: <>Date, time and place of birth. Add them in <Link className="al-link" to="/dashboard/people">your dashboard</Link> after checkout.</> },
  { title: "Nikita reads your chart", body: "Your planetary periods and the month’s transits, read against your own chart. Not your sun sign." },
  { title: "Your letter arrives on the 1st", body: "By email, before the month begins. Weekly plans also get a letter every Saturday morning." },
  { title: "Timing", body: "Join by the 25th to receive the next month’s letter. Join later and your letters begin with the edition after. Saturday letters start the first Saturday after you join." },
];

const FAQS = [
  { q: "Is this a sun sign horoscope?",
    a: "No. Every letter is calculated from your own Vedic birth chart and your current planetary periods. Two people born in the same month get different letters." },
  { q: "Are the letters printed or digital?",
    a: "Digital. Each letter arrives by email and is kept in your dashboard, along with your stickers and sky calendar." },
  { q: "When does my first letter arrive?",
    a: "If you join by the 25th, your first monthly letter arrives on the 1st of the next month. Weekly plans also receive a Saturday letter from the first Saturday after you join." },
  { q: "What if I don’t know my birth time?",
    a: <>Tell us what you know. A rough time still gives a useful monthly letter, though the hora guide and house based timing are sharper with an exact one. If you want certainty, start with <Link className="al-link" to="/rectification">birth time rectification</Link>.</> },
  { q: "How do the personal questions work?",
    a: "On Letters + Nikita, you can send up to three focused questions a month, such as a move, a job offer or a conversation you are planning. Nikita answers each one from your chart." },
  { q: "Is this advice I should act on?",
    a: "Letters are a timing and reflection tool, not financial, legal or medical advice. Use your dates alongside the people who handle those decisions, not instead of them." },
];

const STICKERS = ["einstein_sticker", "dua_lipa_sticker", "smart_hot_sticker", "jpmorgan_sticker"];

// ─────────────────────────────────────────────────────────────────────────────
// Next edition: letters go out on the 1st; the cutoff is the 25th, 11:59 pm IST.
// ─────────────────────────────────────────────────────────────────────────────

const IST = 5.5 * 3600e3;
export function nextEdition(now = Date.now()) {
  const local = new Date(now + IST);
  const y = local.getUTCFullYear();
  let m = local.getUTCMonth();
  let cutoff = Date.UTC(y, m, 25, 23, 59, 59) - IST;
  if (now > cutoff) { m += 1; cutoff = Date.UTC(y, m, 25, 23, 59, 59) - IST; }
  return { cutoff, edition: new Date(Date.UTC(y, m + 1, 1)) };
}

function useNow(everyMs: number) {
  const [now, setNow] = useState(Date.now);
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), everyMs); return () => clearInterval(t); }, [everyMs]);
  return now;
}

function NextLetter() {
  const now = useNow(30_000);
  const { cutoff, edition } = nextEdition(now);
  const month = edition.toLocaleString(undefined, { month: "long", timeZone: "UTC" });
  const day = new Date(cutoff).toLocaleString(undefined, { day: "numeric", month: "long", timeZone: "Asia/Kolkata" });
  const left = Math.max(0, cutoff - now);
  const parts = [
    ["Days", Math.floor(left / 864e5)],
    ["Hours", Math.floor(left / 36e5) % 24],
    ["Minutes", Math.floor(left / 6e4) % 60],
  ] as const;
  return (
    <section className="lt-next" aria-labelledby="lt-next-title">
      <div>
        <p className="al-eyebrow">The next letter</p>
        <h2 id="lt-next-title">Join now for the {month} letter.</h2>
        <p>Join by {day}, 11:59 pm IST, and your first letter arrives on 1 {month}.</p>
      </div>
      <dl className="lt-count" aria-label={`Time left to join for the ${month} letter`}>
        {parts.map(([label, n]) => <div key={label}><dt>{label}</dt><dd>{String(n).padStart(2, "0")}</dd></div>)}
      </dl>
    </section>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Page
// ─────────────────────────────────────────────────────────────────────────────

const jump = (e: MouseEvent<HTMLAnchorElement>) => {
  e.preventDefault();
  scrollToHash(e.currentTarget.getAttribute("href")!);
};

export function Letters() {
  const region = useRegion();
  const active = [...letterPlans].reverse().find((p) => hasAccess(p.id)) ?? (hasAccess("letters") ? letterPlans[0] : undefined);

  return (
    <div className="lt">
      {/* Hero */}
      <header className="al-skyband al-skyband--day lt-hero">
        <DaySky birds={3} clouds={4} />
        <div className="lt-hero-copy">
          <p className="lt-kicker"><Star size={12} /> Personal Vedic astrology, by letter <Star size={12} /></p>
          <h1>Your month, written in your stars.</h1>
          <p>Letters from The Astrael is a monthly letter written from your own birth chart: the dates to move, the days to wait, and the hours that work for you.</p>
          <div className="lt-hero-actions">
            {active
              ? <a className="al-btn" href="#your-letters" onClick={jump}>Your letters</a>
              : <a className="al-btn" href="#plans" onClick={jump}>Join Letters</a>}
            <a className="lt-quiet" href="#receive" onClick={jump}>See what arrives</a>
          </div>
          <p className="lt-words">Know your dates <Star size={9} /> Plan your week <Star size={9} /> Trust your timing</p>
        </div>
      </header>

      <main className="lt-main">
        {active ? (
          <section id="your-letters" className="lt-member" aria-labelledby="lt-member-title">
            <p className="al-eyebrow">Your membership</p>
            <h2 id="lt-member-title">{PLAN_COPY[active.id].name} is active.</h2>
            <p>Your demo membership is saved in this browser. This month’s stickers and sky calendar are ready.</p>
            <Link className="al-link" to="/moon-calendar">Open the sky calendar</Link>
            <div className="al-stickers">
              {STICKERS.map((n) => <a href={`/stickers/${n}.jpg`} download key={n}><img alt={n.replace(/_/g, " ")} src={`/stickers/${n}.jpg`} /></a>)}
            </div>
          </section>
        ) : <NextLetter />}

        {/* What arrives */}
        <section id="receive" className="lt-receive" aria-labelledby="lt-receive-title">
          <div className="lt-receive-head">
            <p className="al-eyebrow">What you receive</p>
            <h2 id="lt-receive-title">A month you can see coming.</h2>
          </div>
          <figure className="al-letter lt-sample">
            <span className="al-stamp" aria-hidden="true"><Star size={22} /></span>
            <figcaption className="lt-sample-tag">Sample letter</figcaption>
            <p>Dear Ananya,</p>
            <p>January opens quietly for you. Jupiter is steady in your tenth house this month, so let work come to you before you chase it.</p>
            <ul className="lt-dates">
              <li><b>6 Jan</b> Start something new</li>
              <li><b>9 Jan</b> Contracts and signatures</li>
              <li><b>14 Jan</b> Important conversations</li>
              <li className="is-caution"><b>19 to 20 Jan</b> Caution window: rest, finish what is open</li>
            </ul>
            <i>With love, Nikita</i>
          </figure>
          <ul className="lt-list">
            {RECEIVE.map((r) => (
              <li key={r.title}>
                <span className="lt-plus" aria-hidden="true">+</span>
                <div>
                  <p className="lt-when">{r.when} <span>· {r.plans}</span></p>
                  <h3>{r.title}</h3>
                  <p>{r.body}</p>
                </div>
              </li>
            ))}
          </ul>
          <p className="lt-foot">Every letter is calculated from your own birth chart and written by Nikita.</p>
        </section>

        {/* Proof before the ask */}
        <section className="lt-proof" aria-labelledby="lt-proof-title">
          <p className="al-eyebrow">From Nikita’s readings</p>
          <h2 id="lt-proof-title">Words that mean the world.</h2>
          <div className="lt-quotes">
            {REVIEWS.map((r) => (
              <blockquote key={r.name}>
                <p>“{r.text}”</p>
                <footer>{r.name} <span>· Etsy review</span></footer>
              </blockquote>
            ))}
          </div>
          <p className="lt-proof-stat">160 reviews on Etsy, averaging 4.97 out of 5.</p>
        </section>

        {/* Plans */}
        <section id="plans" className="lt-plans" aria-labelledby="lt-plans-title">
          <p className="al-eyebrow">Membership</p>
          <h2 id="lt-plans-title">Choose your letters.</h2>
          <p className="lt-sub">Start with the month, or follow every week with Nikita beside you.</p>
          <div className="lt-plan-grid">
            {letterPlans.map((plan) => {
              const c = PLAN_COPY[plan.id];
              const mine = active?.id === plan.id;
              return (
                <article key={plan.id} className={"lt-plan" + (c.featured ? " is-featured" : "")}>
                  {c.featured && <span className="lt-badge">Recommended</span>}
                  <p className="lt-cadence">{c.cadence}</p>
                  <h3>{c.name}</h3>
                  <p className="lt-price"><strong>{formatPrice(plan.priceUsd, region)}</strong> / month</p>
                  <p className="lt-blurb">{c.blurb}</p>
                  <ul>{c.includes.map((x) => <li key={x}>{x}</li>)}</ul>
                  {mine
                    ? <p className="lt-mine">Your plan</p>
                    : <Link className={"al-btn" + (c.featured ? "" : " al-ghost")} to={`/checkout?item=${plan.id}`}>Choose {c.name.replace(/^The /, "")}</Link>}
                </article>
              );
            })}
          </div>
          <p className="lt-terms">Prices shown in your currency. Plans renew monthly; renewal terms and any taxes are confirmed at checkout.</p>
        </section>

        {/* How it works */}
        <section className="lt-steps" aria-labelledby="lt-steps-title">
          <p className="al-eyebrow">How it works</p>
          <h2 id="lt-steps-title">From your chart to your inbox.</h2>
          <ol>
            {STEPS.map((s, i) => (
              <li key={s.title}>
                <span className="lt-num">{String(i + 1).padStart(2, "0")}</span>
                <div><h3>{s.title}</h3><p>{s.body}</p></div>
              </li>
            ))}
          </ol>
        </section>

        {/* The person writing */}
        <section className="lt-about" aria-labelledby="lt-about-title">
          <span className="lt-about-mark" aria-hidden="true"><Star size={30} /></span>
          <div>
            <p className="al-eyebrow">The person writing to you</p>
            <h2 id="lt-about-title">Every letter is written by Nikita.</h2>
            <p>Nikita is the astrologer behind The Astrael. She reads each chart through its planetary periods and the Moon’s cycles, and writes every letter herself, for one person at a time.</p>
            <Link className="al-link" to="/about">More about Nikita</Link>
          </div>
        </section>

        {/* FAQ */}
        <section className="lt-faq" aria-labelledby="lt-faq-title">
          <p className="al-eyebrow">Questions</p>
          <h2 id="lt-faq-title">Things you might be wondering.</h2>
          {FAQS.map((f, i) => (
            <details key={f.q} open={i === 0}>
              <summary>{f.q}</summary>
              <p>{f.a}</p>
            </details>
          ))}
        </section>

        {!active && (
          <section className="lt-close">
            <p className="lt-glyphs" aria-hidden="true">✦ ☾ ✧</p>
            <h2>Your next letter is being written.</h2>
            <a className="al-btn" href="#plans" onClick={jump}>Choose your letters</a>
          </section>
        )}
      </main>
    </div>
  );
}

export default Letters;
