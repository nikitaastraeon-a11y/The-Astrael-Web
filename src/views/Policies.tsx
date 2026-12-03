"use client";
import { Link } from "@/lib/router";
import { PaperPage } from "@/components/PaperPage";
import { ContactSection } from "@/components/home/HomeSections";
import { CONTACT_EMAIL } from "@/lib/contact";

// Terms, privacy, refunds and contact. Keep them in step with what the site actually does:
// if checkout, accounts or a new third-party service change, update these pages in the same change.
const UPDATED = "3 December 2026";

const Mail = () => <a className="al-link" href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>;
const Updated = () => <p className="al-fine">Last updated {UPDATED}</p>;

export function Terms() {
  return (
    <PaperPage title="Terms of service" intro="The agreement between you and The Astrael when you use this site or buy from it.">
      <Updated />
      <h2>Who we are</h2>
      <p>The Astrael is a Vedic astrology studio run by Nikita, the astrologer, and Rounak, the developer, from India. “We” and “us” in these terms mean The Astrael. You can reach us at <Mail />.</p>

      <h2>What we offer</h2>
      <ul>
        <li><strong>Free tools:</strong> birth charts, horoscopes, sky maps, calendars and artwork studios you can use without paying.</li>
        <li><strong>Readings:</strong> personalised Vedic astrology reports that Nikita prepares from your birth details and sends as a PDF to your email.</li>
        <li><strong>Letters from The Astrael:</strong> a monthly membership with a personal letter and digital extras.</li>
        <li><strong>Digital downloads:</strong> artwork files from our studios and the result of a birth time rectification.</li>
      </ul>

      <h2>Astrology is for reflection, not advice</h2>
      <p>Our readings, horoscopes and tools describe astrological patterns to help you reflect. They are not medical, psychological, legal or financial advice, and they do not predict events with certainty. Please make important decisions with a qualified professional.</p>

      <h2>Orders and prices</h2>
      <ul>
        <li>Prices are shown in the currency of your location and are the amount you pay, including any taxes shown at checkout.</li>
        <li>Payments are handled by our payment partner. We never see or store your full card details.</li>
        <li>An order is accepted when payment is confirmed and you receive our confirmation email.</li>
        <li>If we cannot fulfil an order, for example because the birth details cannot be read, we will contact you and refund you in full if we can’t resolve it.</li>
      </ul>

      <h2>Delivery</h2>
      <ul>
        <li>Readings arrive by email as a PDF within the time shown on each product page, counted from when your payment and birth details are received.</li>
        <li>Digital downloads and rectification results are available immediately after payment.</li>
        <li>Nothing is shipped by post. Please check that your email address is correct; we can resend anything that did not arrive.</li>
      </ul>

      <h2>Letters membership</h2>
      <ul>
        <li>The membership renews every month at the same price until you cancel.</li>
        <li>You can cancel at any time by writing to <Mail />. Cancelling stops the next payment; you keep the month you have already paid for.</li>
        <li>We will tell you by email before any change to the price, and you can cancel before it applies.</li>
      </ul>

      <h2>Refunds</h2>
      <p>Our <Link className="al-link" to="/refund-policy">refund and cancellation policy</Link> explains when you can get your money back.</p>

      <h2>Your account</h2>
      <p>An Astrael account keeps your birth details and saved people on the device you use. Keep your device secure, and tell us if you think someone else is using your details.</p>

      <h2>Using what you buy</h2>
      <ul>
        <li>Readings and artwork are for your personal use. You may print artwork and share it with friends and family.</li>
        <li>You may not resell, republish or use our readings, artwork, text or designs commercially without our written permission.</li>
        <li>The site, its text, artwork, software and the name The Astrael belong to us.</li>
      </ul>

      <h2>Fair use of the site</h2>
      <p>Please don’t misuse the site: no attempts to break, overload or scrape it, and no unlawful use. We may refuse service to anyone who does.</p>

      <h2>Our responsibility</h2>
      <p>We prepare every reading with care, but we can’t promise the site will always be available or free of errors. As far as the law allows, our total liability for any order is limited to the amount you paid for it. Nothing in these terms limits your rights as a consumer under the law.</p>

      <h2>Changes</h2>
      <p>We may update these terms. The date at the top shows the latest version. Orders are covered by the terms in place when you placed them.</p>

      <h2>Law</h2>
      <p>These terms are governed by the laws of India. If you have a problem, write to us first at <Mail /> and we will do our best to put it right.</p>
    </PaperPage>
  );
}

export function Privacy() {
  return (
    <PaperPage title="Privacy policy" intro="What we collect, why, where it goes, and how to have it removed.">
      <Updated />
      <h2>The short version</h2>
      <ul>
        <li>We ask only for what a chart or an order needs: usually your name, email and birth details.</li>
        <li>Your account lives on your own device, not on our servers.</li>
        <li>We don’t sell your data, and we don’t add advertising or analytics trackers to the site.</li>
      </ul>

      <h2>What we collect and why</h2>
      <ul>
        <li><strong>Birth details</strong> (date, time and place of birth, for you or someone you add): to calculate charts and prepare readings.</li>
        <li><strong>Name and email</strong>: to deliver a reading, send your membership letters, answer your messages, or tell you when something you signed up for opens.</li>
        <li><strong>Order details</strong>: what you bought, when, and the amount, to deliver it and keep accounting records.</li>
        <li><strong>Photos</strong> you add to the Aura studio are processed inside your browser and are not uploaded to us.</li>
      </ul>

      <h2>Where it is stored</h2>
      <ul>
        <li><strong>Your account, saved charts and saved people</strong> are kept in your browser’s storage on your device. Deleting your account from your account page, or clearing your browser’s site data, removes them.</li>
        <li><strong>Birth details</strong> are sent securely to our chart calculation service to work out planetary positions. They are used for that calculation only.</li>
        <li><strong>Orders and sign-ups</strong> are kept on our servers so we can fulfil them.</li>
      </ul>

      <h2>Services we use</h2>
      <ul>
        <li>Our hosting and security provider (Cloudflare), which serves the site and checks that forms are sent by people, not bots.</li>
        <li>Our chart calculation server, which receives birth details to calculate charts.</li>
        <li>Google Fonts, which serves some typefaces used in downloadable artwork.</li>
        <li>Our payment partner, which processes payments. Card details go to them directly, never to us.</li>
      </ul>
      <p>Each of them receives only what it needs to do its job.</p>

      <h2>Your location</h2>
      <p>We show prices in your currency by reading your device’s time zone and language. We don’t look up your IP address with any outside service to do this.</p>

      <h2>How long we keep it</h2>
      <p>We keep order records for as long as tax and accounting law requires, and other information only for as long as we need it for the purpose above. Data stored on your device stays until you delete it.</p>

      <h2>Your rights</h2>
      <p>You can ask us to show, correct or delete the personal data we hold about you, or to stop emailing you, at any time. Write to <Mail /> and we will reply within 30 days.</p>

      <h2>Children</h2>
      <p>If you are under 18, please use the site and buy from it only with a parent or guardian’s permission.</p>

      <h2>Changes</h2>
      <p>If we change how we use your data, we will update this page and the date at the top.</p>

      <h2>Contact</h2>
      <p>Questions about your privacy: <Mail />.</p>
    </PaperPage>
  );
}

export function RefundPolicy() {
  return (
    <PaperPage title="Refunds and cancellations" intro="Every reading is written for one person, so here is exactly when you can change your mind.">
      <Updated />
      <h2>Readings</h2>
      <ul>
        <li><strong>Before Nikita starts:</strong> write to us and you get your money back in full.</li>
        <li><strong>Once your reading is written or delivered:</strong> it can’t be refunded, because it was prepared for you alone.</li>
        <li><strong>If it is late:</strong> if your reading has not arrived within the time shown on the product page, and you haven’t heard from us, you can ask for a full refund.</li>
        <li><strong>If something is wrong:</strong> if your reading was prepared from the wrong birth details or is missing what the product page describes, tell us and we will correct it at no cost.</li>
      </ul>

      <h2>Letters membership</h2>
      <ul>
        <li>Cancel at any time by writing to <Mail />. Your next monthly payment won’t be taken.</li>
        <li>You keep the month you have already paid for. We don’t refund part of a month.</li>
        <li>If you cancel before your first letter has been written, we refund that first payment in full.</li>
      </ul>

      <h2>Digital downloads and rectification</h2>
      <ul>
        <li>Artwork files and rectification results are delivered immediately, so they can’t be refunded once you have downloaded or revealed them.</li>
        <li>If a file is faulty or won’t open, tell us and we will fix it or refund you.</li>
      </ul>

      <h2>Charged twice or by mistake?</h2>
      <p>Duplicate or mistaken charges are always refunded in full.</p>

      <h2>How to ask for a refund</h2>
      <p>Write to <Mail /> with your order number or the email you used. We reply within two working days. Approved refunds go back to your original payment method; depending on your bank, they usually appear within 5 to 10 working days.</p>
    </PaperPage>
  );
}

export function Contact() {
  return (
    <PaperPage wide title="Contact us" intro="Questions about a reading, an order, a refund or the Letters membership. A person reads every message.">
      <ContactSection />
      <p className="al-fine">See also our <Link className="al-link" to="/terms">terms</Link>, <Link className="al-link" to="/privacy">privacy policy</Link> and <Link className="al-link" to="/refund-policy">refund policy</Link>.</p>
    </PaperPage>
  );
}
