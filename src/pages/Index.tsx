import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import TestimonialsSection from "@/components/TestimonialsSection";
import Atmosphere from "@/components/sky/Atmosphere";
import DaySky from "@/components/sky/DaySky";
import Grain from "@/components/sky/Grain";
import { WaitlistForm } from "./Community";

// One recommended door (the birth chart, the most personal start) and three quieter ones.
// A clear default beats four equal choices; the product name is the small label.
const lead = { to: "/vedic-chart", glow: "blush", eyebrow: "Recommended first", title: "Understand yourself", copy: "Discover your birth chart and the patterns that make you, you.", cta: "Explore my chart", note: "Free. You’ll need your birth date, time and place." };
const paths = [
  { to: "/horoscope", glow: "ember", eyebrow: "Horoscope", title: "Navigate your day", copy: "Today’s influences and your supportive hours." },
  { to: "/shop", glow: "blush", eyebrow: "Readings", title: "Understand what’s ahead", copy: "Your next chapter, read personally by Nikita." },
  { to: "/star-map", glow: "aurora", eyebrow: "Star map", title: "Explore the universe", copy: "The sky from any meaningful time and place." },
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
          <Link to={lead.to} className="al-door al-door--lead">
            <span className={`al-glow al-glow--${lead.glow}`} aria-hidden="true"><Grain opacity={.35} seed={3} /></span>
            <span className="al-door-body">
              <small>{lead.eyebrow}</small>
              <h3>{lead.title}</h3>
              <p>{lead.copy}</p>
              <span className="al-btn">{lead.cta}<ArrowRight size={18} strokeWidth={2} aria-hidden="true" /></span>
              <em>{lead.note}</em>
            </span>
          </Link>
          <ul className="al-door-list">
            {paths.map((p, i) => (
              <li key={p.to}>
                <Link to={p.to} className="al-door al-door--row">
                  <span className={`al-glow al-glow--${p.glow}`} aria-hidden="true"><Grain opacity={.35} seed={i + 7} /></span>
                  <span className="al-door-body">
                    <small>{p.eyebrow}</small>
                    <h3>{p.title}</h3>
                    <p>{p.copy}</p>
                  </span>
                  <span className="al-door-go" aria-hidden="true"><ArrowRight size={18} strokeWidth={1.8} /></span>
                </Link>
              </li>
            ))}
          </ul>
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
