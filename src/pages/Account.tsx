import { useState, type FormEvent } from "react";
import { Link, Navigate, useLocation } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { readDemo } from "@/lib/demoStore";
import { ContactForm, PaperPage } from "@/components/PaperPage";
import LocationAutocomplete, { type LocationData } from "@/components/birthsky/LocationAutocomplete";

export function AccountForm({ signup }: { signup: boolean }) {
  const { profile, signUp, signIn } = useAuth();
  const [error, setError] = useState("");
  const location = useLocation();
  if (profile) return <Navigate to={location.state?.from || "/dashboard"} replace />;
  return <PaperPage title={signup ? "Create your account" : "Sign in"} intro="Your demo profile lives in this browser. Use it to keep your details together.">
    <form className="al-form" onSubmit={e => {
      e.preventDefault();
      const values = new FormData(e.currentTarget);
      const email = String(values.get("email"));
      setError((signup ? signUp(String(values.get("name")), email) : signIn(email)) || "");
    }}>
      {signup && <label>Your name<input name="name" autoComplete="name" required /></label>}
      <label>Email address<input type="email" name="email" autoComplete="email" required /></label>
      {error && <p role="alert">{error}</p>}
      <button className="al-btn">{signup ? "Create demo account" : "Sign in to this browser"}</button>
    </form>
    <Link className="al-link" state={location.state} to={signup ? "/login" : "/signup"}>{signup ? "Already registered? Sign in" : "Create an account"}</Link>
  </PaperPage>;
}

export function Dashboard() {
  const { profile, signOut, saveBirth } = useAuth();
  const [place, setPlace] = useState<LocationData | null>(() => profile?.birth ? { city:profile.birth.city,label:profile.birth.city,lat:profile.birth.lat,lon:profile.birth.lng,timezone:profile.birth.timezone,utcOffset:0 } : null);
  const [message, setMessage] = useState("");
  if (!profile) return <Navigate to="/login" state={{ from: "/dashboard" }} replace />;
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!place) { setMessage("Select a city from the list."); return; }
    const values = new FormData(e.currentTarget);
    saveBirth({ date:String(values.get("date")),time:String(values.get("time")),city:place.label,lat:place.lat,lng:place.lon,timezone:place.timezone });
    setMessage("Birth details saved on this device.");
  };
  return <PaperPage title={profile.full_name} intro={profile.email}>
    <h2>Your birth details</h2><p>Save these once for your personal chart and astrocartography map.</p>
    <form onSubmit={submit} className="al-form"><label>Birth date<input type="date" name="date" required defaultValue={profile.birth?.date}/></label><label>Birth time<input type="time" name="time" required defaultValue={profile.birth?.time}/></label>
      <label>Birth city</label><LocationAutocomplete value={place?.label || ""} onChange={setPlace}/>
      <button className="al-btn">Save details</button><p role="status">{message}</p>
    </form>
    {readDemo("kundli."+profile.id, null) && <p><Link className="al-link" to="/vedic-chart">Open saved Kundli</Link></p>}
    <button className="al-link" onClick={signOut}>Sign out</button>
  </PaperPage>;
}
