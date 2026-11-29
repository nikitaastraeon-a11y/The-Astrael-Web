import LogoMark from "./LogoMark";
import { Link } from "react-router-dom";
import AsciiArt from "./AsciiArt";

const navLinks = [
  { href: "#about", label: "About", isHash: true },
  { href: "#signs", label: "Signs", isHash: true },
  { href: "#services", label: "Sessions", isHash: true },
  { href: "/vedic-chart", label: "Kundli", isHash: false },
  { href: "/about", label: "About Me", isHash: false },
  { href: "#newsletter", label: "Newsletter", isHash: true },
];

const hiddenTools = [
  { href: "/today", label: "Today" },
  { href: "/transits", label: "Transits" },
  { href: "/astrocartography", label: "ACG Map" },
  { href: "/astro-poster", label: "ACG Poster" },
  { href: "/star-universe", label: "Star Map" },
  { href: "/birth-sky", label: "Birth Sky" },
  { href: "/family-sky", label: "Family Sky" },
  { href: "/synastry", label: "Synastry" },
  { href: "/our-story", label: "Our Story" },
  { href: "/first-sky", label: "First Sky" },
  { href: "/zodiac-poster", label: "Zodiac Portrait" },
  { href: "/moon-phase", label: "Moon Poster" },
  { href: "/sky-now", label: "Sky Now" },
  { href: "/moon-calendar", label: "Moon Calendar" },
];

const FooterSection = () => {
  return (
    <footer className="border-t border-border pt-12 pb-8 px-6 relative z-40 bg-background">
      <AsciiArt
        motif="asterism"
        className="absolute -top-3 left-1/2 -translate-x-1/2 text-[10px] text-foreground/15"
      />
      <div className="max-w-4xl mx-auto">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-8 mb-8">
          <div className="flex items-center gap-2.5">
            <LogoMark size={16} className="text-foreground opacity-50" />
            <span className="font-display text-lg text-foreground tracking-wide">Astraeon</span>
          </div>

          <div className="flex flex-wrap gap-x-6 gap-y-2">
            {navLinks.map((link) =>
              link.isHash ? (
                <a
                  key={link.label}
                  href={link.href}
                  className="font-mono text-xs tracking-[0.15em] uppercase text-muted-foreground hover:text-foreground transition-colors"
                >
                  {link.label}
                </a>
              ) : (
                <Link
                  key={link.label}
                  to={link.href}
                  className="font-mono text-xs tracking-[0.15em] uppercase text-muted-foreground hover:text-foreground transition-colors"
                >
                  {link.label}
                </Link>
              )
            )}
          </div>

          <a
            href="https://instagram.com/nikita.astraeon"
            target="_blank"
            rel="noopener noreferrer"
            className="font-mono text-xs tracking-[0.15em] uppercase text-foreground/60 hover:text-foreground transition-colors"
          >
            ↗ @nikita.astraeon
          </a>
        </div>

        {/* Coming Soon / Hidden Tools Section */}
        <div className="border-t border-border/60 py-8 mt-8">
          <p className="font-mono text-xs tracking-[0.15em] uppercase text-muted-foreground mb-4">
            Coming Soon
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            {hiddenTools.map((tool) => (
              <Link
                key={tool.label}
                to={tool.href}
                className="font-mono text-xs tracking-[0.1em] text-muted-foreground/60 hover:text-foreground transition-colors opacity-50 hover:opacity-100"
              >
                {tool.label}
              </Link>
            ))}
          </div>
        </div>

        <div className="border-t border-border/60 pt-5 flex flex-col sm:flex-row items-center justify-between gap-2">
          <p className="font-mono text-xs text-muted-foreground tracking-wide">© 2026 Astraeon</p>
          <p className="font-mono text-xs text-muted-foreground/60 tracking-wide">Vedic Astrology · Swiss Ephemeris · Lahiri Ayanamsha</p>
        </div>
      </div>
    </footer>
  );
};

export default FooterSection;
