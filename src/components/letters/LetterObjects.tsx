// The pieces of a Letters edition, drawn as paper objects for the Letters page.
// They are HTML, not photos: they stay sharp, follow the real edition month, and
// show exactly what the digital edition contains. Every date and time is a sample.
import Star from "@/components/sky/Star";
import "./LetterObjects.css";

export type PieceId = "letter" | "calendar" | "hora" | "print" | "stickers" | "weekly" | "question";

// Sidereal Sun sign for the middle of each month, so the print matches the edition's sky.
const MONTH_SIGN = ["capricornus", "aquarius", "pisces", "aries", "taurus", "gemini", "cancer", "leo", "virgo", "libra", "scorpio", "sagittarius"];
const SIGN_NAME: Record<string, string> = {
  capricornus: "Capricorn", aquarius: "Aquarius", pisces: "Pisces", aries: "Aries", taurus: "Taurus", gemini: "Gemini",
  cancer: "Cancer", leo: "Leo", virgo: "Virgo", libra: "Libra", scorpio: "Scorpio", sagittarius: "Sagittarius",
};
export const editionSign = (edition: Date) => MONTH_SIGN[edition.getUTCMonth()];
export const signName = (slug: string) => SIGN_NAME[slug];

const monthName = (d: Date, style: "long" | "short" = "long") => d.toLocaleString("en-GB", { month: style, timeZone: "UTC" });

function Letter() {
  return (
    <div className="lo-obj lo-letter"><div className="lo-in">
      <span className="lo-stamp" aria-hidden="true"><Star size={14} /></span>
      <p className="lo-kicker">Letters from The Astrael</p>
      <p className="lo-dear">Dear stargazer,</p>
      <p className="lo-text">This month opens quietly for you. Let work come to you before you chase it.</p>
      <span className="lo-lines" aria-hidden="true"><i /><i /><i /><i /><i /></span>
      <p className="lo-sign">With love, Nikita</p>
    </div></div>
  );
}

const GOOD = [6, 9, 14, 23, 27];
const CAUTION = [19, 20];
function Calendar({ edition }: { edition: Date }) {
  const y = edition.getUTCFullYear(), m = edition.getUTCMonth();
  const offset = new Date(Date.UTC(y, m, 1)).getUTCDay();
  const days = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
  return (
    <div className="lo-obj lo-calendar"><div className="lo-in">
      <p className="lo-kicker">Your timing calendar</p>
      <p className="lo-month">{monthName(edition)}</p>
      <div className="lo-grid" aria-hidden="true">
        {["S", "M", "T", "W", "T", "F", "S"].map((d, i) => <b key={i}>{d}</b>)}
        {Array.from({ length: offset }, (_, i) => <span key={"o" + i} />)}
        {Array.from({ length: days }, (_, i) => i + 1).map((d) => (
          <span key={d} className={GOOD.includes(d) ? "is-good" : CAUTION.includes(d) ? "is-caution" : ""}>{d}</span>
        ))}
      </div>
      <p className="lo-legend"><span className="is-good" /> Favourable <span className="is-caution" /> Caution</p>
    </div></div>
  );
}

const HORAS = [["♃︎", "06:58", "Fruitful"], ["♂︎", "08:02", "Action"], ["☉︎", "09:05", "Vigorous"], ["♀︎", "10:09", "Beneficial"], ["☿︎", "11:13", "Quick"], ["☾︎", "12:16", "Gentle"]];
function Hora() {
  return (
    <div className="lo-obj lo-hora"><div className="lo-in">
      <p className="lo-kicker">Today’s hours</p>
      <p className="lo-month">Hora guide</p>
      <ul>{HORAS.map(([g, t, w]) => <li key={t}><span className="lo-glyph">{g}</span><span>{t}</span><em>{w}</em></li>)}</ul>
    </div></div>
  );
}

function Print({ edition }: { edition: Date }) {
  const sign = editionSign(edition);
  return (
    <div className="lo-obj lo-print"><div className="lo-in">
      <img src={`/sky/art/${sign}.webp`} alt="" loading="lazy" draggable={false} />
      <p className="lo-print-name">{signName(sign)}</p>
      <p className="lo-print-sub">The {monthName(edition)} sky</p>
    </div></div>
  );
}

const STICKERS = ["einstein_sticker", "dua_lipa_sticker", "smart_hot_sticker", "jpmorgan_sticker"];
function Stickers() {
  return (
    <div className="lo-obj lo-stickers"><div className="lo-in">
      <div className="lo-sticker-grid">{STICKERS.map((s) => <img key={s} src={`/stickers/${s}.jpg`} alt="" loading="lazy" draggable={false} />)}</div>
    </div></div>
  );
}

const WEEK: [string, "Action" | "Steady" | "Rest"][] = [["S", "Rest"], ["M", "Action"], ["T", "Steady"], ["W", "Action"], ["T", "Steady"], ["F", "Rest"], ["S", "Steady"]];
function Weekly() {
  return (
    <div className="lo-obj lo-weekly"><div className="lo-in">
      <p className="lo-kicker">Saturday letter</p>
      <p className="lo-month">Your week ahead</p>
      <div className="lo-week" aria-hidden="true">
        {WEEK.map(([d, s], i) => <span key={i} className={"is-" + s.toLowerCase()}><i /><b>{d}</b></span>)}
      </div>
      <p className="lo-legend"><span className="is-action" /> Action <span className="is-steady" /> Steady <span className="is-rest" /> Rest</p>
      <span className="lo-lines" aria-hidden="true"><i /><i /><i /></span>
    </div></div>
  );
}

function Question() {
  return (
    <div className="lo-obj lo-question"><div className="lo-in">
      <p className="lo-kicker">Your question</p>
      <p className="lo-q">Is March a good month to move?</p>
      <p className="lo-a">Wait for the 12th. The weeks after are kinder to new homes than the ones before.</p>
      <p className="lo-sign">Nikita</p>
    </div></div>
  );
}

export function Piece({ id, edition }: { id: PieceId; edition: Date }) {
  switch (id) {
    case "letter": return <Letter />;
    case "calendar": return <Calendar edition={edition} />;
    case "hora": return <Hora />;
    case "print": return <Print edition={edition} />;
    case "stickers": return <Stickers />;
    case "weekly": return <Weekly />;
    case "question": return <Question />;
  }
}

const ORDER: PieceId[] = ["stickers", "hora", "letter", "print", "calendar", "weekly", "question"];

/** The whole edition laid out on a desk. Pieces the plan does not include fade away. */
export function Flatlay({ pieces, edition, label }: { pieces: PieceId[]; edition: Date; label: string }) {
  return (
    <figure className="lo-flatlay" role="img" aria-label={label}>
      {ORDER.map((id) => (
        <div key={id} className={`lo-place lo-place--${id}` + (pieces.includes(id) ? "" : " is-off")} aria-hidden="true">
          <Piece id={id} edition={edition} />
        </div>
      ))}
      <figcaption>Sample edition · {monthName(edition)}</figcaption>
    </figure>
  );
}
