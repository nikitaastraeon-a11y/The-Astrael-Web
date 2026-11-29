import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { ContactForm, PaperPage } from "@/components/PaperPage";
import Star from "@/components/sky/Star";
import { useAuth } from "@/contexts/AuthContext";
import { normalizeEmail, readDemo, writeDemo } from "@/lib/demoStore";
import { hasAccess, formatPrice, letters } from "@/lib/commerce";
import { useRegion } from "@/hooks/useRegion";

export function WaitlistForm(){
  const {profile}=useAuth();
  const [joined,setJoined]=useState("");
  const entries=()=>readDemo<{email:string;name:string}[]>("app-waitlist",[]);
  const submit=(e:FormEvent<HTMLFormElement>)=>{
    e.preventDefault();
    const fields=new FormData(e.currentTarget);
    const email=profile?.email || normalizeEmail(String(fields.get("email")));
    const name=profile?.full_name || String(fields.get("name")).trim();
    if(!entries().some(x=>x.email===email))writeDemo("app-waitlist",[...entries(),{email,name}]);
    setJoined(email);
  };
  const saved=joined || (profile && entries().some(x=>x.email===profile.email) && profile.email);
  return saved?<p role="status" className="al-note">Your waitlist entry for {saved} is saved in this browser.</p>:<form className="al-form" onSubmit={submit}><ContactForm/><button className="al-btn">Join the app waitlist</button></form>;
}
export function Waitlist(){return <PaperPage sky="day" title="Join The Astrael app waitlist" intro="The birds will bring word when The Astrael is ready for your phone."><WaitlistForm/></PaperPage>;}
export function Letters(){
  const active=hasAccess("letters");
  const region=useRegion();
  return <PaperPage sky="day" title="Letters from The Astrael" intro="A little mail from Nikita’s corner of the sky."><div className="al-letter"><span className="al-stamp" aria-hidden="true"><Star size={22}/></span><p>Dear stargazer,</p><p>Each month, open a digital letter, collect a sheet of celestial stickers, and turn the page on a Vedic sky calendar.</p><i>With love, Nikita</i></div>
    <h2>{active?"Your membership":"The digital membership"}</h2>{active?<><p>Your demo membership is active on this device.</p><Link className="al-link" to="/moon-calendar">Open the sky calendar</Link><div className="al-stickers">{["einstein_sticker","dua_lipa_sticker","smart_hot_sticker","jpmorgan_sticker"].map(n=><a href={"/stickers/"+n+".jpg"} download key={n}><img alt={n.replace(/_/g," ")} src={"/stickers/"+n+".jpg"}/></a>)}</div></>:<><p>One letter, digital stickers and a calendar · {formatPrice(letters.priceUsd,region)} per month in the preview.</p><Link className="al-btn" to="/checkout?item=letters">Join Letters</Link></>}</PaperPage>;
}
