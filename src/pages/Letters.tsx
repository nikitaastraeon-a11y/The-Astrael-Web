import { useState } from "react";
import { Link } from "react-router-dom";
import { PaperPage } from "@/components/PaperPage";
import { useAuth } from "@/contexts/AuthContext";
import { useRegion } from "@/hooks/useRegion";
import { formatPrice, hasAccess, letterPlans } from "@/lib/commerce";
import { Flatlay, Piece, editionSign, signName, type PieceId } from "@/components/letters/LetterObjects";
import "./Letters.css";

const plans = {
  "letters-monthly": { name: "Monthly letter", description: "A personal Vedic letter, a timing calendar, a daily hora guide, the month’s constellation print and digital stickers." },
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
  { id: "stickers", title: "A sticker sheet", plan: "Every plan", body: "A sheet of digital celestial stickers, new each month." },
  { id: "weekly", title: "Your Saturday letter", plan: "Weekly letters and up", body: "Every Saturday, your week ahead on love, career and money, with an Action, Steady, Rest guide for each day." },
  { id: "question", title: "Your questions, answered", plan: "Letters + Nikita", body: "Up to three personal questions a month, answered by Nikita from your chart." },
];
const stickers = [
  ["einstein_sticker", "Einstein"], ["dua_lipa_sticker", "Dua Lipa"],
  ["smart_hot_sticker", "Smart and hot"], ["jpmorgan_sticker", "J. P. Morgan"],
];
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
  const { cutoff, edition } = nextEdition();
  const formatDay = (date: Date | number) => new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", timeZone: "Asia/Kolkata" }).format(date);

  return <PaperPage wide sky="day" title="Letters from The Astrael" intro="A digital letter from Nikita, a sky calendar for your month, and a few stickers to keep.">
    <div className="letters-spread">
      <Flatlay pieces={planPieces[plan.id]} edition={edition} label={`What arrives with ${planName(plan.id).name}: ${inside(editionSign(edition)).filter((x) => planPieces[plan.id].includes(x.id)).map((x) => x.title.toLowerCase()).join(", ")}`} />
      {active ? <section className="letters-plan" id="your-letters">
        <p className="al-eyebrow">{planName(plan.id).name}</p>
        <h2>Your digital collection</h2>
        <p>Your demo subscription is saved in this browser. Choose a sticker to download.</p>
        <div className="al-stickers">{stickers.map(([file, name]) =>
          <a key={file} href={`/stickers/${file}.jpg`} download aria-label={`Download the ${name} sticker`}>
            <img alt={name} src={`/stickers/${file}.jpg`} loading="lazy" />
          </a>)}</div>
        <Link className="al-link" to="/moon-calendar">Open your sky calendar</Link>
      </section> : <section className="letters-plan" id="plans">
        <label className="al-label" htmlFor="letters-plan">Choose your letters</label>
        <select className="al-input" id="letters-plan" value={plan.id} onChange={(event) => setPlanId(event.target.value)}>
          {letterPlans.map((item) => <option key={item.id} value={item.id}>{planName(item.id).name}</option>)}
        </select>
        <p>{planName(plan.id).description}</p>
        <p><strong>{formatPrice(plan.priceUsd, region)}</strong> per month</p>
        <Link className="al-btn" to={`/checkout?item=${plan.id}`}>Join Letters</Link>
        <small>Join by {formatDay(cutoff)} for the {formatDay(edition)} edition. Demo checkout uses a sample payment.</small>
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
        <p className="al-eyebrow">{active ? "Your demo edition" : "Inside a sample letter"}</p>
        <h2>Dear {active && profile ? profile.full_name.split(" ")[0] : "stargazer"},</h2>
        <p>This month, find a window where you can see the Moon. Sketch its shape tonight, then come back to the same spot a week from now. What has changed in the sky? What has changed for you?</p>
        <i>With love, Nikita</i>
      </article>
    </div>
  </PaperPage>;
}

export default Letters;
