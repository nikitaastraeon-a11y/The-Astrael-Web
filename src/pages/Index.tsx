import Navbar from "@/components/Navbar";
import HeroSection from "@/components/HeroSection";
import CosmicScroll from "@/components/CosmicScroll";

const Index = () => {
  return (
    <div className="min-h-screen relative flex flex-col justify-between overflow-hidden bg-background">
      {/* Scroll-reactive cosmic starfield */}
      <CosmicScroll />
      <Navbar />

      <main className="relative z-10 flex-1 flex flex-col items-center justify-center">
        <HeroSection />
      </main>

      <footer className="relative z-10 border-t border-border/40 py-6 text-center text-xs text-muted-foreground font-mono">
        <div className="container mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p>© {new Date().getFullYear()} Astraeon · Vedic Ephemeris & Astrology</p>
          <div className="flex items-center gap-4">
            <a href="/membership" className="hover:text-foreground transition text-primary">
              Membership
            </a>
            <span className="text-border">·</span>
            <a href="/vedic-chart" className="hover:text-foreground transition text-primary">
              Kundli Generator
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Index;
