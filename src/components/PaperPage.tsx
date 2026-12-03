import type { ReactNode } from "react";
import { useAuth } from "@/contexts/AuthContext";
import NightSky from "@/components/sky/NightSky";
import DaySky from "@/components/sky/DaySky";
import { Breadcrumbs } from "@/components/Breadcrumbs";
/** A clean paper page. `sky` opens the header onto one of The Astrael's skies. */
export function PaperPage({title, intro, children, wide=false, sky}: {title:string; intro?:string; children?:ReactNode; wide?:boolean; sky?:"night"|"day"}) {
  if (!sky) return <main className={"al-page"+(wide?" al-wide":"")}><Breadcrumbs /><h1>{title}</h1>{intro && <p className="al-intro">{intro}</p>}{children}</main>;
  return <>
    <header className={"al-skyband al-skyband--"+sky}>
      {sky==="night" ? <NightSky trees={false} density={0.8}/> : <DaySky birds={2} clouds={3}/>}
      <div className="al-skyband-copy"><h1>{title}</h1>{intro && <p>{intro}</p>}</div>
    </header>
    <main className={"al-page al-after-band"+(wide?" al-wide":"")}>{children}</main>
  </>;
}
export function ContactForm() {
  const { profile } = useAuth();
  return profile ? <p className="al-contact">Using <strong>{profile.full_name}</strong> · {profile.email}</p> : <><label>Your name<input name="name" autoComplete="name" required pattern=".*\S.*" /></label><label>Email address<input name="email" type="email" autoComplete="email" required /></label></>;
}
