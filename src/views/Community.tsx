"use client";
import { Link } from "@/lib/router";
import NightSky from "@/components/sky/NightSky";
import { useAuth } from "@/contexts/AuthContext";
import { API_URL } from "@/lib/env";
import { CONTACT_EMAIL } from "@/lib/contact";
import { CheckoutWaitlist } from "@/components/checkout/CheckoutWaitlist";

const APP_COPY = {
  intro: "Be among the first to explore The Astrael app.",
  cta: "Get early access",
  done: "when the app is ready",
};

/** App waitlist sign-up. Without the commerce API (NEXT_PUBLIC_API_URL) it offers email instead, so no sign-up is lost. */
export function WaitlistForm() {
  const { profile } = useAuth();
  if (API_URL) return <CheckoutWaitlist source="app" copy={APP_COPY} defaultEmail={profile?.email} />;
  const href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent("The Astrael app waitlist")}`;
  return (
    <div className="al-form">
      <a className="al-btn" href={href}>Get early access</a>
      <small>Write to {CONTACT_EMAIL} and we’ll tell you when the app is ready.</small>
    </div>
  );
}

export function WaitlistBenefits() {
  return (
    <ul className="al-benefits">
      <li>Personalized daily insights</li>
      <li>Your daily planetary hours</li>
      <li>Understand yourself and your connections</li>
      <li>Build rituals for personal growth</li>
    </ul>
  );
}

export function Waitlist() {
  return (
    <main className="al-app-invite">
      <section className="al-invite-copy" aria-labelledby="invite-title">
        <p className="al-eyebrow">The Astrael app</p>
        <h1 id="invite-title">A little universe<br />in your pocket.</h1>
        <p className="al-intro">Meet The Astrael app: your personal space for daily astrology, self-discovery and living in rhythm with your sky.</p>
        <WaitlistBenefits />
        <WaitlistForm />
      </section>
      <figure className="al-invite-plate">
        <div className="al-invite-art">
          <NightSky trees={false} timelapse={false} />
          <div className="al-invite-orbit" aria-hidden="true" />
          <img src="/sky/art/cygnus-lyra.webp" alt="Celestial atlas illustration of Cygnus and Lyra" width="1024" height="870" />
        </div>
        <figcaption>
          <span><small>From the celestial atlas</small>Cygnus &amp; Lyra</span>
          <Link className="al-link" to="/star-map">Explore the sky</Link>
        </figcaption>
      </figure>
    </main>
  );
}
