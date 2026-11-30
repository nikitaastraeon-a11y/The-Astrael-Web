import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { etsyShopUrl } from "@/data/etsySnapshot";
import { reviews, reviewStats } from "@/data/reviews";
import "./Reviews.css";

const PAGE = 24;
type Filter = "words" | "all" | "4";

const fmtDate = (iso: string) =>
  new Date(iso + "T12:00:00Z").toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" });

function Stars({ rating }: { rating: number }) {
  return (
    <span className="rv-stars" role="img" aria-label={`${rating} out of 5 stars`}>
      {"★".repeat(rating)}<span aria-hidden="true">{"★".repeat(5 - rating)}</span>
    </span>
  );
}

export default function Reviews() {
  const stats = useMemo(() => reviewStats(), []);
  const [filter, setFilter] = useState<Filter>("words");
  const [query, setQuery] = useState("");
  const [oldest, setOldest] = useState(false);
  const [shown, setShown] = useState(PAGE);

  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    const out = reviews.filter((r) =>
      (filter === "all" || (filter === "words" ? !!r.text : r.rating === 4)) &&
      (!q || r.text.toLowerCase().includes(q) || r.name.toLowerCase().includes(q)));
    return oldest ? [...out].reverse() : out;
  }, [filter, query, oldest]);

  const reset = (fn: () => void) => { fn(); setShown(PAGE); };
  const visible = list.slice(0, shown);

  return (
    <main className="rv">
      <header className="rv-head">
        <p className="al-eyebrow">Review library</p>
        <h1>What readers say about Nikita’s readings</h1>
        <p className="rv-intro">
          Every review here was left by a buyer on our Etsy shop and is shown word for word, emoji and all.
          Nothing is edited or left out.
        </p>

        <div className="rv-summary">
          <div className="rv-score">
            <strong>{stats.avg.toFixed(2)}</strong>
            <Stars rating={Math.round(stats.avg)} />
            <span>{stats.total} verified Etsy reviews since {fmtDate(stats.since).replace(/ \d+,/, "")}</span>
          </div>
          <dl className="rv-bars">
            {stats.byStar.map(({ star, count }) => (
              <div key={star}>
                <dt>{star} star</dt>
                <dd>
                  <span className="rv-bar"><span style={{ width: `${(count / stats.total) * 100}%` }} /></span>
                  <span className="rv-count">{count}</span>
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </header>

      <div className="rv-tools" role="search">
        <div className="rv-chips" role="group" aria-label="Show">
          {([["words", `With words (${stats.withWords})`], ["all", `All (${stats.total})`], ["4", `4 star (${stats.byStar[1].count})`]] as const).map(([key, label]) => (
            <button key={key} type="button" aria-pressed={filter === key} onClick={() => reset(() => setFilter(key))}>{label}</button>
          ))}
        </div>
        <label className="rv-search">
          <span className="sr-only">Search reviews</span>
          <input type="search" placeholder="Search reviews, e.g. career, detailed" value={query} onChange={(e) => reset(() => setQuery(e.target.value))} />
        </label>
        <button type="button" className="rv-sort" onClick={() => reset(() => setOldest((o) => !o))}>
          {oldest ? "Oldest first" : "Newest first"}
        </button>
      </div>

      <p className="rv-status" aria-live="polite">
        {list.length === 0 ? "No reviews match that search." : `Showing ${visible.length} of ${list.length}`}
      </p>

      <ol className="rv-grid">
        {visible.map((r, i) => (
          <li key={`${r.date}-${r.name}-${i}`} className={r.text ? "" : "is-quiet"}>
            <Stars rating={r.rating} />
            {r.text
              ? <blockquote>{r.text.split(/\n+/).map((line, j) => <p key={j}>{line}</p>)}</blockquote>
              : <p className="rv-none">Left {r.rating} stars without a written review.</p>}
            <footer><b>{r.name}</b> · <time dateTime={r.date}>{fmtDate(r.date)}</time> · verified Etsy buyer</footer>
          </li>
        ))}
      </ol>

      {shown < list.length && (
        <div className="rv-more">
          <button type="button" className="al-btn" onClick={() => setShown((s) => s + PAGE)}>
            Show {Math.min(PAGE, list.length - shown)} more
          </button>
        </div>
      )}

      <section className="rv-cta">
        <h2>Your chart, read by Nikita</h2>
        <p>Every reading starts from your own Vedic birth chart. Choose one in our shop, or see the full review history on Etsy.</p>
        <div>
          <Link className="al-btn" to="/shop">Browse readings</Link>
          <a className="al-link" href={etsyShopUrl + "#reviews"} target="_blank" rel="noreferrer">Reviews on Etsy</a>
        </div>
      </section>
    </main>
  );
}
