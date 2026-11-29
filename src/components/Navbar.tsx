import { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { Menu, X, ShoppingBag } from "lucide-react";
import LogoMark from "./LogoMark";
import { useAuth } from "@/contexts/AuthContext";
import ThemeToggle from "./ThemeToggle";

const links=[["/horoscope","Horoscope"],["/sky-now","Sky Now"],["/star-map","Star map"],["/museum","Museum"],["/shop","Shop"],["/letters","Letters"]];
export default function Navbar({glass=false}:{glass?:boolean}={}){
  const [open,setOpen]=useState(false);
  const {profile}=useAuth();
  const location=useLocation();
  useEffect(()=>setOpen(false),[location.pathname]);
  return <header className={glass?"al-nav al-nav--glass":"al-nav"}><Link className="al-brand" to="/"><LogoMark size={28}/>The Astrael</Link>
    <button type="button" className="al-menu" aria-label={open?"Close navigation":"Open navigation"} aria-expanded={open} onClick={()=>setOpen(!open)}>{open?<X/>:<Menu/>}</button>
    <nav aria-label="Main navigation" className={open?"is-open":""}>{links.map(([url,label])=><NavLink key={url} to={url}>{label}</NavLink>)}
    <NavLink to="/checkout" aria-label="Cart"><ShoppingBag size={18}/></NavLink><ThemeToggle/><Link className="al-nav-account" to={profile?"/dashboard":"/signup"}>{profile?"Your account":"Sign up"}</Link></nav>
  </header>;
}
