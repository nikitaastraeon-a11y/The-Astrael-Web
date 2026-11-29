import { Link } from "react-router-dom";
import { PaperPage } from "@/components/PaperPage";

const exhibits = [
  ["birth-sky", "Birth Sky", "The stars above your birthplace at your first breath."],
  ["first-sky", "First Sky", "A keepsake of the night a child arrived."],
  ["moon-phase", "Moon Phase", "A lunar portrait of any date that matters."],
  ["our-story", "Our Story", "The sky of the night you met."],
  ["synastry", "Synastry", "Two charts drawn together as one artwork."],
  ["family-sky", "Family Sky", "Every birth sky in your family on one page."],
  ["zodiac-poster", "Zodiac Poster", "Your sign drawn as a constellation print."],
  ["astro-poster", "Astro Poster", "Your birth chart as a museum-grade wheel."],
  ["astrocartography", "Astrocartography", "Where your planets cross the map."],
  ["aura-studio", "Aura Studio", "A portrait in the colours of your chart."],
] as const;

export default function Museum() {
  return (
    <PaperPage wide sky="night" title="The Astrael Museum" intro="Make a keepsake of your sky. Choose a studio and create your artwork.">
      <div className="al-shop-grid">
        {exhibits.map(([slug, title, copy]) => (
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
