import type { ReactNode } from "react";
import { useAuth } from "@/contexts/AuthContext";
export function PaperPage({title, intro, children, wide=false}: {title:string; intro?:string; children?:ReactNode; wide?:boolean}) {
  return <main className={"al-page"+(wide?" al-wide":"")}><h1>{title}</h1>{intro && <p className="al-intro">{intro}</p>}{children}</main>;
}
export function ContactForm() {
  const { profile } = useAuth();
  return profile ? <p className="al-contact">Using <strong>{profile.full_name}</strong> · {profile.email}</p> : <><label>Your name<input name="name" autoComplete="name" required pattern=".*\S.*" /></label><label>Email address<input name="email" type="email" autoComplete="email" required /></label></>;
}
