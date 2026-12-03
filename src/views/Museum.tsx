"use client";
import { Link } from "@/lib/router";
import { PaperPage } from "@/components/PaperPage";
import { exhibits } from "@/data/museum";


export default function Museum() {
  return (
    <PaperPage wide sky="night" title="The Astrael Museum" intro="Explore your sky and design a keepsake. Artwork previews are free. A one-time purchase unlocks the clean download.">
      <div className="al-shop-grid">
        {exhibits.map(({ slug, title, copy }) => (
          <article key={slug} className="al-product">
            <Link to={"/" + slug}><img loading="lazy" src={`/museum/${slug}.webp`} alt={title + " artwork"} /></Link>
            <h2>{title}</h2>
            <p>{copy}</p>
            <Link className="al-link" to={"/" + slug}>Open the studio</Link>
          </article>
        ))}
      </div>
    </PaperPage>
  );
}
