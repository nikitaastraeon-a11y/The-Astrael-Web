import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import TestimonialsSection from "@/components/TestimonialsSection";
import Atmosphere from "@/components/sky/Atmosphere";
import DaySky from "@/components/sky/DaySky";
import Grain from "@/components/sky/Grain";
import { WaitlistForm } from "./Community";

// Four doors, named by what a person wants to know. The product name is the small label.
const paths = [
  { to: "/vedic-chart", glow: "blush", eyebrow: "Birth chart", title: "Understand yourself", copy: "Discover your birth chart and the patterns that make you, you.", cta: "Explore my chart" },
  { to: "/horoscope", glow: "ember", eyebrow: "Horoscope", title: "Navigate your day", copy: "Explore today’s influences, supportive hours and moments for reflection.", cta: "See my day" },
  { to: "/shop", glow: "aurora", eyebrow: "Readings", title: "Understand what’s ahead", copy: "Explore the next chapter of your life through personalized astrology.", cta: "Explore readings" },
  { to: "/star-map", glow: "aurora", eyebrow: "Star map", title: "Explore the universe", copy: "See the stars and planets from any meaningful time and place.", cta: "Open the sky" },
];

export default function Index() {
  return (
    <main className="al-home">
      <section className="al-hero" aria-labelledby="hero-title">
        <Atmosphere aurora={false} />
        <div className="al-hero-copy">
          <h1 id="hero-title">The sky when<br />you were born.</h1>
          <p className="al-hero-lede">Discover the patterns that shape who you are, understand the season of life you’re in, and find your own rhythm through Vedic astrology.</p>
          <div className="al-actions">
            <Link className="al-btn" to="/vedic-chart">Discover my birth chart</Link>
            <Link className="al-btn al-ghost" to="/star-map">Explore today’s sky</Link>
          </div>
          <p className="al-hero-note-free">Free to explore. Made personal to you.</p>
        </div>
      </section>

      <section className="al-section" aria-labelledby="start-title">
        <header className="al-section-head">
          <p className="al-eyebrow">Start here</p>
          <h2 id="start-title">What would you like to understand?</h2>
        </header>
        <div className="al-doors">
          {paths.map(p => (
            <Link key={p.to} to={p.to} className="al-door">
              <span className={`al-glow al-glow--${p.glow}`} aria-hidden="true"><Grain opacity={.35} seed={p.to.length} /></span>
              <small>{p.eyebrow}</small>
              <h3>{p.title}</h3>
              <p>{p.copy}</p>
              <span className="al-door-cta">{p.cta}</span>
              <span className="al-door-go" aria-hidden="true"><ArrowRight size={18} strokeWidth={1.8} /></span>
            </Link>
          ))}
        </div>
      </section>

      <section className="al-museum-feature">
        <Link to="/our-story" className="al-museum-art">
          <img loading="lazy" src="/museum/our-story.webp" alt="Our Story keepsake showing the Moon on a couple’s milestone dates" />
        </Link>
        <div>
          <p className="al-eyebrow">The Astrael Museum</p>
          <h2>See the sky on the night you met.</h2>
          <p>Pick the date and the Moon appears as it was, together with the moments that followed, on one print.</p>
          <div className="al-actions"><Link className="al-btn" to="/our-story#dates">Choose your date</Link><Link className="al-link" to="/museum">Browse the Museum</Link></div>
        </div>
      </section>

      <TestimonialsSection />

      <section className="al-wait al-window">
        <DaySky />
        <div>
          <h2>Join The Astrael app waitlist</h2>
          <p>The birds will bring word when The Astrael app is ready for your phone.</p>
          <Link className="al-link" to="/about">Meet Nikita and Rounak</Link>
        </div>
        <WaitlistForm />
      </section>
    </main>
  );
}
