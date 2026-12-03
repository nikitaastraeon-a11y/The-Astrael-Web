import { Link } from "@/lib/router";
import LogoMark from "./LogoMark";
import NightSky from "./sky/NightSky";
const groups=[
  ["Explore",[["Horoscope","/horoscope"],["Today","/today"],["Star map","/star-map"],["Sky Now","/sky-now"],["Moon calendar","/moon-calendar"],["Transits","/transits"]]],
  ["Studios",[["Vedic birth chart","/vedic-chart"],["Birth chart rectification","/rectification"],["Human Design","/human-design"],["Aura Studio","/aura-studio"],["The Astrael Museum","/museum"]]],
  ["The Astrael",[["Our shop","/shop"],["Letters from The Astrael","/letters"],["Reviews","/reviews"],["App waitlist","/app-waitlist"],["About","/about"]]],
  ["Help",[["Contact us","/contact"],["Terms of service","/terms"],["Privacy policy","/privacy"],["Refunds and cancellations","/refund-policy"]]]
] as const;
export default function FooterSection(){return <footer className="al-footer"><NightSky timelapse={false} density={0.7}/><div><Link className="al-brand" to="/"><LogoMark size={28}/>The Astrael</Link><p>Vedic astrology, art and letters.</p><p className="al-signoff">Written under a thousand stars.</p></div>{groups.map(([title,links])=><div key={title}><h2>{title}</h2>{links.map(([label,url])=>url.startsWith("https:")?<a key={url} href={url}>{label}</a>:<Link key={url} to={url}>{label}</Link>)}</div>)}</footer>;}
