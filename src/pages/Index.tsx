import { Link } from "react-router-dom";
import { Telescope, Orbit, Mail } from "lucide-react";
import TestimonialsSection from "@/components/TestimonialsSection";
import { WaitlistForm } from "./Community";
const paths=[
  {to:"/horoscope",title:"Your horoscope",copy:"Read the day through your Vedic Moon sign.",icon:Orbit},
  {to:"/star-map",title:"The star map",copy:"Set the time and place. Find what rises above your horizon.",icon:Telescope},
  {to:"/letters",title:"Letters from The Astrael",copy:"Digital letters, stickers and a monthly sky calendar.",icon:Mail}
];
export default function Index(){return <><main className="al-home"><section className="al-hero"><div className="al-hero-copy"><p className="al-eyebrow">A Vedic sky atlas</p><h1>The Astrael</h1><p className="al-deck">The sky the moment<br/>you were born.</p><Link className="al-btn al-light" to="/vedic-chart">Explore your birth chart</Link></div><img className="al-atlas" alt="Northern star atlas with constellation lines and celestial coordinates" src="/images/northern-atlas.svg"/></section>
    <div className="al-paths">{paths.map(({to,title,copy,icon:Icon})=><Link key={to} to={to}><Icon size={24} strokeWidth={1.3}/><h2>{title}</h2><p>{copy}</p></Link>)}</div>
    <section className="al-museum-feature"><Link to="/museum"><img src="/museum/birth-sky.webp" alt="Birth Sky poster from The Astrael Museum"/></Link><div><p className="al-eyebrow">The Astrael Museum</p><h2>Make a keepsake<br/>of your sky.</h2><p>Create a birth sky, a lunar portrait or a map of the night you met.</p><Link className="al-btn" to="/museum">Visit the museum</Link></div></section>
    <TestimonialsSection/><section className="al-band al-wait"><div><h2>Join The Astrael<br/>app waitlist</h2><p>Leave your details for the app launch.</p><Link className="al-link" to="/about">Meet Nikita and Rounak</Link></div><WaitlistForm/></section></main></>;}
