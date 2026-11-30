import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import TestimonialsSection from "@/components/TestimonialsSection";
import Atmosphere from "@/components/sky/Atmosphere";
import DaySky from "@/components/sky/DaySky";
import Grain from "@/components/sky/Grain";
import { WaitlistForm } from "./Community";

// Three doors, each with its own painted light, so the choice reads at a glance.
const paths = [
  { to: "/horoscope", glow: "ember", eyebrow: "Every day", title: "Your horoscope", copy: "Read the day through your Vedic Moon sign." },
  { to: "/star-map", glow: "aurora", eyebrow: "Tonight", title: "The star map", copy: "Set a time and place, and see what rises above your horizon." },
  { to: "/letters", glow: "blush", eyebrow: "Once a month", title: "Letters from The Astrael", copy: "A letter from your chart, with your best dates and hours." },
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
          <h2 id="start-title">Three ways into your sky</h2>
        </header>
        <div className="al-doors">
          {paths.map(p => (
            <Link key={p.to} to={p.to} className="al-door">
              <span className={`al-glow al-glow--${p.glow}`} aria-hidden="true"><Grain opacity={.35} seed={p.to.length} /></span>
              <small>{p.eyebrow}</small>
              <h3>{p.title}</h3>
              <p>{p.copy}</p>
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
