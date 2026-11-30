import { Link } from "react-router-dom";
import { Telescope, Orbit, Mail } from "lucide-react";
import TestimonialsSection from "@/components/TestimonialsSection";
import NightSky from "@/components/sky/NightSky";
import DaySky from "@/components/sky/DaySky";
import Star from "@/components/sky/Star";
import { WaitlistForm } from "./Community";
const paths=[
  {to:"/horoscope",title:"Your horoscope",copy:"Read the day through your Vedic Moon sign.",icon:Orbit},
  {to:"/star-map",title:"The star map",copy:"Set the time and place. Find what rises above your horizon.",icon:Telescope},
  {to:"/letters",title:"Letters from The Astrael",copy:"A monthly letter from your chart, with your best dates and hours.",icon:Mail}
];
export default function Index(){return <><main className="al-home"><section className="al-hero" aria-label="The Astrael, under a night sky"><NightSky/><div className="al-hero-copy"><p className="al-eyebrow">A Vedic sky atlas</p><h1>The Astrael<Star/></h1><p className="al-deck">The sky the moment<br/>you were born.</p><Link className="al-btn al-light" to="/vedic-chart">Explore your birth chart</Link></div><p className="al-hero-note">The real sky turns once a day. This one, every four minutes.</p></section>
    <div className="al-paths">{paths.map(({to,title,copy,icon:Icon})=><Link key={to} to={to}><Icon size={24} strokeWidth={1.3}/><h2>{title}</h2><p>{copy}</p></Link>)}</div>
    <section className="al-museum-feature">
      <Link to="/our-story"><img loading="lazy" src="/museum/our-story.webp" alt="Our Story keepsake showing the Moon on a couple’s milestone dates" /></Link>
      <div><p className="al-eyebrow">The Astrael Museum</p><h2>See the sky on the night you met.</h2>
        <p>Pick the date and the Moon appears as it was, together with the moments that followed, on one print.</p>
        <div className="flex flex-wrap items-center gap-5"><Link className="al-btn" to="/our-story#dates">Choose your date</Link><Link className="al-link" to="/museum">Browse the Museum</Link></div>
      </div>
    </section>
    <TestimonialsSection/><section className="al-band al-wait"><DaySky/><div><h2>Join The Astrael<br/>app waitlist</h2><p>The birds will bring word when The Astrael app is ready for your phone.</p><Link className="al-link" to="/about">Meet Nikita and Rounak</Link></div><WaitlistForm/></section></main></>;}
