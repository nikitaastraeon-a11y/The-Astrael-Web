import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { ContactForm } from "@/components/PaperPage";
import NightSky from "@/components/sky/NightSky";
import { useAuth } from "@/contexts/AuthContext";
import { normalizeEmail, readDemo, writeDemo } from "@/lib/demoStore";

type Entry = { email: string; name: string };
const getEntries = () => readDemo<Entry[]>("app-waitlist", []);

export function WaitlistForm() {
  const { profile } = useAuth();
  const [joined, setJoined] = useState("");
  const [error, setError] = useState("");
  const saved = profile
    ? getEntries().find(entry => normalizeEmail(entry.email) === normalizeEmail(profile.email))?.email
    : joined;

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const email = normalizeEmail(profile?.email ?? String(fields.get("email")));
    const name = profile?.full_name ?? String(fields.get("name")).trim();
    const entries = getEntries();
    try {
      if (!entries.some(entry => normalizeEmail(entry.email) === email)) {
        writeDemo("app-waitlist", [...entries, { email, name }]);
      }
      setJoined(email);
      setError("");
    } catch {
      setError("Your browser couldn’t save your entry. Allow site storage and try again.");
    }
  }

  if (saved) {
    return <p role="status" className="al-note">Your waitlist entry for <strong>{saved}</strong> is saved in this browser.</p>;
  }

  return (
    <form className="al-form" onSubmit={submit}>
      {profile ? <label>Email address<input name="email" type="email" value={profile.email} readOnly /></label> : <ContactForm />}
      <button className="al-btn" type="submit">Join the app waitlist</button>
      <small>Waitlist entries are saved in this browser.</small>
      {error && <p role="alert">{error}</p>}
    </form>
  );
}

export function Waitlist() {
  return (
    <main className="al-app-invite">
      <section className="al-invite-copy" aria-labelledby="invite-title">
        <p className="al-eyebrow">The Astrael app</p>
        <h1 id="invite-title">A little sky<br />in your pocket.</h1>
        <p className="al-intro">The Astrael is coming to your phone. Join the app waitlist while we get it ready.</p>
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
