import { Link } from "react-router-dom";
import { etsyReviews } from "@/data/etsySnapshot";

// Verbatim Etsy buyer reviews; each links to the matching product in our own shop.
const productId = (url: string) => url.match(/listing\/(\d+)/)?.[1] ?? "";

export default function TestimonialsSection() {
  return (
    <section className="al-band">
      <h2>From Nikita’s readers</h2>
      <div className="al-reviews">
        {etsyReviews.map((r) => (
          <figure key={r.author}>
            <span aria-label={`${r.rating} out of 5 stars`}>{"★".repeat(r.rating)}</span>
            <blockquote>“{r.text}”</blockquote>
            <figcaption>{r.author} · verified Etsy review · <Link to={"/shop/" + productId(r.url)}>{r.context}</Link></figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
