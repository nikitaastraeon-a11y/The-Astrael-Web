"use client";
import { Link } from "@/lib/router";
import { etsyShopUrl } from "@/data/etsySnapshot";
import TestimonialsSection from "@/components/TestimonialsSection";
// import MuseumShowcase from "@/components/MuseumShowcase"; // hidden for now
import Atmosphere from "@/components/sky/Atmosphere";
import DaySky from "@/components/sky/DaySky";
import FeatureBento from "@/components/home/FeatureBento";
// import SkyPreview from "@/components/home/SkyPreview"; // hidden for now
// ReadingsShowcase and WhatIsAstrael are hidden from the home page for now.
import { ContactSection, FaqSection, FoundersSection, LettersTeaser, MethodSection } from "@/components/home/HomeSections";
// import { ReadingsShowcase, WhatIsAstrael } from "@/components/home/HomeSections";
import { reviewStats } from "@/data/reviews";
import { WaitlistBenefits, WaitlistForm } from "./Community";

// Home page order: hero, Start here (tool bento), Astrology simply (method),
// Meet the founders, reviews, app early access, letters, then the FAQ and a contact form.

export default function Index() {
  const { total, avg } = reviewStats();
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
          {total > 0 && <p className="al-hero-proof"><span aria-hidden="true">★★★★★</span> {avg.toFixed(2)} out of 5 from {total} reviews on <a className="al-link" href={etsyShopUrl} target="_blank" rel="noopener noreferrer">Etsy</a></p>}
        </div>
      </section>

      <FeatureBento />

      <MethodSection />

      <FoundersSection />

      <TestimonialsSection />

      {/* Hidden for now: What is The Astrael?, Discover your personal sky, Personal readings, The Astrael Museum
      <WhatIsAstrael />

      <SkyPreview />

      <ReadingsShowcase />

      <MuseumShowcase />
      */}

      <section className="al-wait al-window">
        <DaySky />
        <div>
          <p className="al-eyebrow">App early access</p>
          <h2>A little universe in your pocket.</h2>
          <p>Meet The Astrael app: your personal space for daily astrology, self-discovery and living in rhythm with your sky.</p>
          <WaitlistBenefits />
        </div>
        <WaitlistForm />
      </section>

      <LettersTeaser />

      <FaqSection />

      <ContactSection />
    </main>
  );
}
