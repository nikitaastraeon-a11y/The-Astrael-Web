"use client";
import { motion } from "framer-motion";
import { useNavigate } from "@/lib/router";
import { ArrowLeft } from "lucide-react";
import Navbar from "@/components/Navbar";
import { astroSymbols, type AstroSymbol } from "@/data/astroSymbols";

const categories = [
  { key: "zodiac", title: "Signs of the Zodiac", subtitle: "The twelve celestial archetypes" },
  { key: "planet", title: "Planets of the Solar System", subtitle: "Celestial bodies and their influence" },
  { key: "moon", title: "Moon Phases", subtitle: "The lunar cycle and its meaning" },
  { key: "element", title: "The Four Elements", subtitle: "Fundamental forces of nature" },
  { key: "alchemy", title: "Alchemy Symbols", subtitle: "Ancient mystical emblems" },
  { key: "celestial", title: "Celestial Bodies", subtitle: "Stars, comets & cosmic phenomena" },
] as const;

const SymbolCard = ({ symbol, index }: { symbol: AstroSymbol; index: number }) => (
  <motion.div
    className="flex flex-col items-center gap-3 py-8 px-4 border border-border bg-background hover:bg-secondary/50 transition-colors duration-300"
    initial={{ opacity: 0, y: 16 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true }}
    transition={{ delay: index * 0.04, duration: 0.4 }}
  >
    <svg
      viewBox="0 0 32 32"
      width={40}
      height={40}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="text-foreground"
    >
      <path d={symbol.path} />
    </svg>
    <span className="font-mono text-[11px] tracking-[0.15em] uppercase text-foreground">
      {symbol.name}
    </span>
    <span className="font-body text-[10px] text-muted-foreground text-center leading-relaxed max-w-[140px]">
      {symbol.description}
    </span>
  </motion.div>
);

const SymbolsPage = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="pt-28 pb-20 px-6">
        <motion.button
          onClick={() => navigate("/")}
          className="flex items-center gap-2 font-mono text-[11px] tracking-[0.15em] uppercase text-muted-foreground hover:text-foreground transition-colors mb-16 max-w-5xl mx-auto"
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
        >
          <ArrowLeft size={14} />
          Back
        </motion.button>

        <div className="max-w-5xl mx-auto">
          <motion.p
            className="font-mono text-[11px] tracking-[0.3em] uppercase text-muted-foreground mb-4 text-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            Reference Guide
          </motion.p>
          <motion.h1
            className="text-center font-display text-4xl md:text-6xl font-bold text-foreground mb-6"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            Signs & Symbols
          </motion.h1>
          <motion.p
            className="text-center font-body text-sm text-muted-foreground mb-20 max-w-lg mx-auto"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
          >
            A compendium of astrological glyphs, planetary sigils, lunar phases, and elemental symbols used throughout celestial practice.
          </motion.p>

          {categories.map(({ key, title, subtitle }) => {
            const items = astroSymbols.filter((s) => s.category === key);
            if (items.length === 0) return null;

            const cols =
              key === "zodiac" ? "grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6"
              : key === "planet" ? "grid-cols-2 sm:grid-cols-3 md:grid-cols-5"
              : "grid-cols-2 sm:grid-cols-4";

            return (
              <motion.div
                key={key}
                className="mb-16"
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                viewport={{ once: true }}
              >
                <h2 className="font-display text-2xl md:text-3xl font-bold text-foreground mb-2">
                  {title}
                </h2>
                <p className="font-mono text-[10px] tracking-[0.2em] uppercase text-muted-foreground mb-8">
                  {subtitle}
                </p>
                <div className={`grid ${cols} gap-px bg-border`}>
                  {items.map((symbol, i) => (
                    <SymbolCard key={symbol.id} symbol={symbol} index={i} />
                  ))}
                </div>
              </motion.div>
            );
          })}
        </div>
      </main>
    </div>
  );
};

export default SymbolsPage;
