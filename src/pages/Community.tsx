import { useState, type FormEvent } from "react";
import { ContactForm, PaperPage } from "@/components/PaperPage";
import { useAuth } from "@/contexts/AuthContext";
import { normalizeEmail, readDemo, writeDemo } from "@/lib/demoStore";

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
  const saved=profile ? entries().some(x=>x.email===profile.email) && profile.email : joined;
  return saved?<p role="status" className="al-note">Your waitlist entry for {saved} is saved in this browser.</p>:<form className="al-form" onSubmit={submit}>{profile ? <label>Email address<input name="email" type="email" value={profile.email} readOnly /></label> : <ContactForm/>}<button className="al-btn">Join the app waitlist</button></form>;
}
export function Waitlist(){return <PaperPage sky="day" title="Join The Astrael app waitlist" intro="The birds will bring word when The Astrael is ready for your phone."><WaitlistForm/></PaperPage>;}
