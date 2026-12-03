"use client";
import { useState } from "react";
import { Link } from "@/lib/router";
import { PaperPage } from "@/components/PaperPage";
import { useAuth } from "@/contexts/AuthContext";
import { useNow } from "@/hooks/useNow";
import { useRegion } from "@/hooks/useRegion";
import { formatPrice, hasAccess, letterPlans } from "@/lib/commerce";
import { Flatlay, Piece, editionSign, signName, type PieceId } from "@/components/letters/LetterObjects";
import "./Letters.css";

const plans = {
  "letters-monthly": { name: "Monthly letter", description: "A personal letter from your birth chart, your timing calendar, a daily hora guide and the month’s constellation print." },
  "letters-weekly": { name: "Weekly letters", description: "The monthly collection, plus a letter for the week ahead each Saturday." },
  "letters-nikita": { name: "Letters + Nikita", description: "The monthly and weekly letters, plus up to three personal questions each month." },
};
const MONTHLY: PieceId[] = ["letter", "calendar", "hora", "print", "stickers"];
const planPieces: Record<string, PieceId[]> = {
  "letters-monthly": MONTHLY,
  "letters-weekly": [...MONTHLY, "weekly"],
  "letters-nikita": [...MONTHLY, "weekly", "question"],
};
const inside = (sign: string): { id: PieceId; title: string; body: string; plan: string }[] => [
  { id: "letter", title: "Your letter", plan: "Every plan", body: "A personal letter from Nikita on the month ahead, written from your own birth chart." },
  { id: "calendar", title: "Your timing calendar", plan: "Every plan", body: "The month at a glance: your favourable days for beginnings, contracts and conversations, and the days to keep soft." },
  { id: "hora", title: "Your hora guide", plan: "Every plan", body: "The supportive hours of each day, calculated for where you live." },
  { id: "print", title: "The month’s print", plan: "Every plan", body: `An engraved constellation print of the month’s sky, ${signName(sign)} this edition, to download and keep.` },
  { id: "stickers", title: "Your collectibles", plan: "Every plan", body: "Original celestial collectibles: your Moon and rising marks, the month’s planet and a reflection prompt, new each month." },
  { id: "weekly", title: "Your Saturday letter", plan: "Weekly letters and up", body: "Every Saturday, your week ahead on love, career and money, with an Action, Steady, Rest guide for each day." },
  { id: "question", title: "Your questions, answered", plan: "Letters + Nikita", body: "Up to three personal questions a month, answered by Nikita from your chart." },
];
const forWho: Record<string, { tagline: string; bullets: string[] }> = {
  "letters-monthly": { tagline: "For monthly clarity and planning", bullets: ["Personal monthly letter", "Timing calendar and hora guide", "Constellation art and collectibles"] },
  "letters-weekly": { tagline: "For ongoing guidance", bullets: ["Everything in Monthly", "A personal letter every Saturday", "Weekly love, career and money themes", "Action, Steady and Rest guide"] },
  "letters-nikita": { tagline: "For a closer, personal experience", bullets: ["Everything in Weekly", "Up to three personal questions a month", "Answers written by Nikita from your chart"] },
};
const planName = (id: string) => plans[id as keyof typeof plans];
const IST = 5.5 * 3_600_000;

export function nextEdition(now = Date.now()) {
  const local = new Date(now + IST);
  const year = local.getUTCFullYear();
  let month = local.getUTCMonth();
  const firstCutoff = Date.UTC(year, month, 25, 23, 59, 59, 999) - IST;
  if (now > firstCutoff) month += 1;
  return { cutoff: new Date(Date.UTC(year, month, 25, 23, 59, 59, 999) - IST).getTime(), edition: new Date(Date.UTC(year, month + 1, 1)) };
}

export function Letters() {
  const { profile } = useAuth();
  const region = useRegion();
  const [planId, setPlanId] = useState(letterPlans[0].id);
  const active = [...letterPlans].reverse().find((plan) => hasAccess(plan.id)) ?? (hasAccess("letters") ? letterPlans[0] : undefined);
  const plan = active ?? letterPlans.find((item) => item.id === planId) ?? letterPlans[0];
  const { cutoff, edition } = nextEdition(useNow().getTime()); // build time until hydrated, so the static HTML and first render match
  const formatDay = (date: Date | number) => new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", timeZone: "Asia/Kolkata" }).format(date);

  return <PaperPage wide sky="day" title="Letters from The Astrael" intro="A little clarity for the month ahead. A personal letter written from your birth chart, with the dates that matter and your own timing calendar.">
    <div className="letters-spread">
      <Flatlay pieces={planPieces[plan.id]} edition={edition} label={`What arrives with ${planName(plan.id).name}: ${inside(editionSign(edition)).filter((x) => planPieces[plan.id].includes(x.id)).map((x) => x.title.toLowerCase()).join(", ")}`} />
      {active ? <section className="letters-plan" id="your-letters">
        <p className="al-eyebrow">{planName(plan.id).name}</p>
        <h2>Your digital collection</h2>
        <p>Your membership is active. Your collectibles and print arrive with each edition.</p>
        <Link className="al-link" to="/moon-calendar">Open your sky calendar</Link>
      </section> : <section className="letters-plan" id="plans">
        <fieldset className="letters-choose">
          <legend className="al-label">Choose your letters</legend>
          {letterPlans.map((item) => {
            const info = forWho[item.id];
            return <label key={item.id} className={`letters-card${item.id === plan.id ? " is-on" : ""}`}>
              <input type="radio" name="letters-plan" value={item.id} checked={item.id === plan.id} onChange={() => setPlanId(item.id)} />
              <span className="letters-card-head"><strong>{planName(item.id).name}</strong><span className="al-num">{formatPrice(item.priceUsd, region)} / month</span></span>
              <em>{info.tagline}</em>
              <ul>{info.bullets.map((b) => <li key={b}>{b}</li>)}</ul>
            </label>;
          })}
        </fieldset>
        <Link className="al-btn" to={`/checkout?item=${plan.id}`}>Join with {planName(plan.id).name}</Link>
        <small>Join by {formatDay(cutoff)} for the {formatDay(edition)} edition.</small>
        <ul className="letters-terms">
          <li><b>Billing:</b> once a month, the same amount, until you cancel.</li>
          <li><b>Delivery:</b> the monthly edition on the 1st; weekly letters every Saturday.</li>
          <li><b>Cancel:</b> any time by writing to us; you keep the month you paid for. <Link className="al-link" to="/refund-policy">Refund policy</Link></li>
          <li><b>Who writes it:</b> your chart is calculated by our software; the letters and answers are written by Nikita.</li>
        </ul>
      </section>}
    </div>
    <section className="letters-inside" aria-labelledby="letters-inside-title">
      <p className="al-eyebrow">What’s inside each edition</p>
      <h2 id="letters-inside-title">Everything that arrives.</h2>
      <ul>{inside(editionSign(edition)).map((item) => (
        <li key={item.id} className={planPieces[plan.id].includes(item.id) ? "" : "is-extra"}>
          <div className={`letters-tile letters-tile--${item.id}`} aria-hidden="true"><Piece id={item.id} edition={edition} /></div>
          <p className="letters-plan-tag">{item.plan}</p>
          <h3>{item.title}</h3>
          <p>{item.body}</p>
        </li>))}</ul>
      <p className="letters-note">Pictures show a sample edition. Your letter, dates and hours are calculated from your own chart.</p>
    </section>
    <div className="letters-sample">
      <article className="al-letter">
        <p className="al-eyebrow">{active ? "Your edition" : "Inside a sample letter"}</p>
        <small className="letters-sample-note">Sample only. Your letter uses your own placements.</small>
        <h2>Dear {active && profile ? profile.full_name.split(" ")[0] : "stargazer"},</h2>
        <p>Mercury moves into your 10th house on the 9th, the part of your chart that governs work and reputation. Your Mercury sits in Virgo, so you do your best thinking when things are specific, not grand.</p>
        <p>That makes the 9th to the 23rd a good window to send the proposal you have been polishing, and to ask for the conversation you have been postponing. Mornings in your Mercury hora are the strongest hours for it.</p>
        <p>A question to carry: what would you start if you stopped waiting for it to feel finished?</p>
        <i>With love, Nikita</i>
      </article>
    </div>
  </PaperPage>;
}

export default Letters;
