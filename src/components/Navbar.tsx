import { useEffect, useRef, useState, type ComponentType } from "react";
import { createPortal } from "react-dom";
import { Link, NavLink, useLocation } from "@/lib/router";
import {
  Menu, X, ShoppingBag, ChevronDown, Telescope, Sunrise, MoonStar, Orbit, Map, Compass,
  ScrollText, Clock, Hexagon, HeartHandshake, Sparkles, CircleDot,
} from "lucide-react";
import LogoMark from "./LogoMark";
import { useAuth } from "@/contexts/AuthContext";
import ThemeToggle from "./ThemeToggle";

type Item = { to: string; label: string; hint: string; icon: ComponentType<{ size?: number; strokeWidth?: number }> };
type Group = { id: string; label: string; lede: string; items: Item[] };

// Two menus hold everything that is a "place to explore"; the rest are one click away.
const groups: Group[] = [
  {
    id: "sky", label: "Sky", lede: "What the sky is doing, today and over time.",
    items: [
      { to: "/sky-now", label: "Sky now", hint: "Where every planet is this minute", icon: Telescope },
      { to: "/today", label: "Today", hint: "Today's sky in plain words", icon: Sunrise },
      { to: "/star-map", label: "Star map", hint: "What rises above your horizon", icon: Compass },
      { to: "/moon-calendar", label: "Moon calendar", hint: "Phases and tithis, month by month", icon: MoonStar },
      { to: "/transits", label: "Transits", hint: "How the planets move through your chart", icon: Orbit },
      { to: "/astrocartography", label: "Astrocartography", hint: "Your chart drawn on the world map", icon: Map },
    ],
  },
  {
    id: "studios", label: "Studios", lede: "Astrology tools for reading a chart properly.",
    items: [
      { to: "/vedic-chart", label: "Vedic birth chart", hint: "Your Kundli, explained", icon: ScrollText },
      { to: "/rectification", label: "Rectification", hint: "Find your true birth time", icon: Clock },
      { to: "/human-design", label: "Human Design", hint: "Your bodygraph and type", icon: Hexagon },
      { to: "/synastry", label: "Synastry", hint: "Two charts, side by side", icon: HeartHandshake },
      { to: "/aura-studio", label: "Aura Studio", hint: "Your chart as colour", icon: Sparkles },
      { to: "/charts", label: "Divisional charts", hint: "Navamsa and the vargas", icon: CircleDot },
    ],
  },
];
// The branded names stay; each one carries a plain-words hint (tooltip on desktop, subtitle on phones).
const links = [
  ["/horoscope", "Horoscope", "Your daily reading by Moon sign"],
  ["/museum", "Museum", "Personalised sky art and keepsakes"],
  ["/shop", "Readings", "Vedic readings, forecasts and reports"],
  ["/letters", "Letters", "Monthly membership: a letter from your chart"],
  ["/about", "About", "Who is behind The Astrael"],
] as const;

export default function Navbar({ glass = false }: { glass?: boolean } = {}) {
  const [open, setOpen] = useState(false);          // phone sheet
  const [menu, setMenu] = useState<string | null>(null);   // desktop dropdown
  const { profile } = useAuth();
  const { pathname } = useLocation();
  const bar = useRef<HTMLElement>(null);
  const hoverTimer = useRef<number | undefined>(undefined);
  const [mounted, setMounted] = useState(false);   // the sheet is portalled to <body>, which the server render has not got
  useEffect(() => setMounted(true), []);

  useEffect(() => { setOpen(false); setMenu(null); }, [pathname]);
  useEffect(() => {
    if (!menu && !open) return;
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") { setMenu(null); setOpen(false); } };
    const click = (e: MouseEvent) => { if (!bar.current?.contains(e.target as Node)) setMenu(null); };
    document.addEventListener("keydown", key);
    document.addEventListener("mousedown", click);
    return () => { document.removeEventListener("keydown", key); document.removeEventListener("mousedown", click); };
  }, [menu, open]);
  useEffect(() => { document.body.classList.toggle("al-sheet-open", open); }, [open]);

  // Hover opens on devices with a mouse; a short delay stops menus flickering as the pointer passes.
  const hover = (id: string | null) => {
    window.clearTimeout(hoverTimer.current);
    hoverTimer.current = window.setTimeout(() => setMenu(id), id ? 60 : 180);
  };
  const inGroup = (g: Group) => g.items.some(i => pathname.startsWith(i.to));

  return (
    <header ref={bar} className={"al-nav" + (glass ? " al-nav--glass" : "") + (open ? " is-open" : "")}>
      <Link className="al-brand" to="/"><LogoMark size={24} />The Astrael</Link>

      <nav aria-label="Main navigation" className="al-nav-main">
        <NavLink to={links[0][0]} title={links[0][2]}>{links[0][1]}</NavLink>
        {groups.map(g => (
          <div key={g.id} className="al-nav-group" onPointerEnter={e => e.pointerType === "mouse" && hover(g.id)} onPointerLeave={e => e.pointerType === "mouse" && hover(null)}>
            <button type="button" className={inGroup(g) ? "active" : ""} aria-expanded={menu === g.id} aria-controls={`menu-${g.id}`}
              onClick={() => setMenu(menu === g.id ? null : g.id)}>
              {g.label}<ChevronDown size={14} strokeWidth={2} aria-hidden="true" />
            </button>
            <div id={`menu-${g.id}`} className="al-menu-panel" hidden={menu !== g.id}>
              <p>{g.lede}</p>
              <ul>{g.items.map(({ to, label, hint, icon: Icon }) => (
                <li key={to}><Link to={to}><span className="al-menu-icon"><Icon size={18} strokeWidth={1.6} /></span><span><strong>{label}</strong><small>{hint}</small></span></Link></li>
              ))}</ul>
            </div>
          </div>
        ))}
        {links.slice(1).map(([to, label, hint]) => <NavLink key={to} to={to} title={hint}>{label}</NavLink>)}
      </nav>

      <div className="al-nav-end">
        <NavLink to="/checkout" className="al-icon-btn" aria-label="Cart"><ShoppingBag size={18} strokeWidth={1.6} /></NavLink>
        <ThemeToggle />
        <Link className="al-nav-account" to={profile ? "/dashboard" : "/signup"}>{profile ? "Your account" : "Create my chart"}</Link>
        <button type="button" className="al-menu" aria-label={open ? "Close navigation" : "Open navigation"} aria-expanded={open} aria-controls="al-sheet" onClick={() => setOpen(!open)}>
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {/* Phones: one sheet, every group laid out, nothing nested. Portalled to <body>:
          the bar's backdrop blur would otherwise trap a fixed sheet inside the bar. */}
      {mounted && createPortal(<div id="al-sheet" className="al-sheet" hidden={!open}>
        <nav aria-label="Main navigation, mobile">
          <div className="al-sheet-top">{links.map(([to, label, hint]) => <NavLink key={to} to={to}><strong>{label}</strong><small>{hint}</small></NavLink>)}</div>
          {groups.map(g => (
            <section key={g.id}>
              <h2>{g.label}<small>{g.id === "studios" ? "Astrology tools" : ""}</small></h2>
              <ul>{g.items.map(({ to, label, hint, icon: Icon }) => (
                <li key={to}><Link to={to}><span className="al-menu-icon"><Icon size={18} strokeWidth={1.6} /></span><span><strong>{label}</strong><small>{hint}</small></span></Link></li>
              ))}</ul>
            </section>
          ))}
          <Link className="al-btn al-btn-block" to={profile ? "/dashboard" : "/signup"}>{profile ? "Your account" : "Create my chart"}</Link>
        </nav>
      </div>, document.body)}
    </header>
  );
}
