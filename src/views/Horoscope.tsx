"use client";
import { Link } from "@/lib/router";
import { PaperPage } from "@/components/PaperPage";
import { zodiacSigns } from "@/data/zodiacData";
import ConstellationSVG from "@/components/ConstellationSVG";
export const rashiNames=["Mesha","Vrishabha","Mithuna","Karka","Simha","Kanya","Tula","Vrishchika","Dhanu","Makara","Kumbha","Meena"];
export default function Horoscope(){return <PaperPage wide sky="night" title="Horoscope" intro="Your sign is a place in the sky. Choose your Vedic Moon sign to read today’s horoscope."><div className="al-signs">{zodiacSigns.map((s,i)=><Link key={s.id} to={"/zodiac/"+s.id}><ConstellationSVG stars={s.stars} lines={s.lines} size={84} animate={false}/><h2>{rashiNames[i]}</h2><p>{s.name}</p></Link>)}</div></PaperPage>;}
