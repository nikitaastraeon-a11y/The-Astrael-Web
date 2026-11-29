import { useParams, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft } from "lucide-react";
import { zodiacSigns } from "@/data/zodiacData";
import ConstellationSVG from "@/components/ConstellationSVG";
import AstroSymbolSVG from "@/components/AstroSymbolSVG";
import DailyHoroscope from "@/components/DailyHoroscope";
import Navbar from "@/components/Navbar";

const bgStars = Array.from({ length: 40 }, (_, i) => ({
  cx: Math.random() * 100,
  cy: Math.random() * 100,
  r: Math.random() * 1.5 + 0.5,
  delay: Math.random() * 5,
  duration: Math.random() * 3 + 2,
}));

const ZodiacDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const sign = zodiacSigns.find((s) => s.id === id);

  if (!sign) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-muted-foreground font-mono text-sm">Sign not found</p>
      </div>
    );
  }

  const elementColors: Record<string, string> = {
    Fire: "text-orange-500 dark:text-orange-400",
    Earth: "text-emerald-600 dark:text-emerald-400",
    Air: "text-sky-500 dark:text-sky-400",
    Water: "text-blue-500 dark:text-blue-400",
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <svg className="w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
          {bgStars.map((star, i) => (
            <motion.circle
              key={i}
              cx={star.cx}
              cy={star.cy}
              r={star.r * 0.15}
              className="fill-foreground"
              initial={{ opacity: 0.05 }}
              animate={{ opacity: [0.05, 0.3, 0.05] }}
              transition={{ duration: star.duration, delay: star.delay, repeat: Infinity, ease: "easeInOut" }}
            />
          ))}
        </svg>
      </div>

      <main className="relative pt-28 pb-20 px-6">
        <motion.button
          onClick={() => navigate("/")}
          className="flex items-center gap-2 font-mono text-sm tracking-[0.1em] uppercase text-muted-foreground hover:text-foreground transition-colors mb-16 max-w-4xl mx-auto"
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.4 }}
        >
          <ArrowLeft size={16} />
          Back to signs
        </motion.button>

        <motion.div
          className="flex flex-col items-center mb-20"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6 }}
        >
          <div className="mb-8">
            <ConstellationSVG stars={sign.stars} lines={sign.lines} size={280} animate={true} />
          </div>

          <motion.div
            className="flex items-center justify-center mb-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
          >
            <AstroSymbolSVG signId={sign.id} size={48} className="text-foreground" />
          </motion.div>

          <motion.h1
            className="font-display text-5xl md:text-7xl font-bold text-foreground"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.6 }}
          >
            {sign.name}
          </motion.h1>

          <motion.p
            className="font-mono text-sm tracking-[0.15em] uppercase text-muted-foreground mt-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
          >
            {sign.dates}
          </motion.p>
        </motion.div>

        <div className="max-w-3xl mx-auto">
          <motion.div
            className="grid grid-cols-3 border border-border mb-16"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
          >
            <div className="p-6 border-r border-border text-center">
              <p className="font-mono text-xs tracking-[0.15em] uppercase text-muted-foreground mb-2">Element</p>
              <p className={`font-display text-xl ${elementColors[sign.element] || "text-foreground"}`}>{sign.element}</p>
            </div>
            <div className="p-6 border-r border-border text-center">
              <p className="font-mono text-xs tracking-[0.15em] uppercase text-muted-foreground mb-2">Ruling Planet</p>
              <p className="font-display text-xl text-foreground">{sign.rulingPlanet}</p>
            </div>
            <div className="p-6 text-center">
              <p className="font-mono text-xs tracking-[0.15em] uppercase text-muted-foreground mb-2">Symbol</p>
              <AstroSymbolSVG signId={sign.id} size={28} className="text-foreground mx-auto" />
            </div>
          </motion.div>

          <motion.div className="mb-16" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.7 }}>
            <p className="font-mono text-sm tracking-[0.2em] uppercase text-muted-foreground mb-6">Nature</p>
            <p className="font-body text-base text-muted-foreground leading-relaxed max-w-2xl">{sign.nature}</p>
          </motion.div>

          <motion.div className="grid md:grid-cols-2 gap-12 mb-16" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.8 }}>
            <div>
              <p className="font-mono text-sm tracking-[0.2em] uppercase text-muted-foreground mb-6">Strengths</p>
              <div className="flex flex-wrap gap-2">
                {sign.traits.map((trait) => (
                  <span key={trait} className="font-mono text-xs tracking-wider px-3 py-1.5 border border-border text-foreground">{trait}</span>
                ))}
              </div>
            </div>
            <div>
              <p className="font-mono text-sm tracking-[0.2em] uppercase text-muted-foreground mb-6">Weaknesses</p>
              <div className="flex flex-wrap gap-2">
                {sign.weaknesses.map((w) => (
                  <span key={w} className="font-mono text-xs tracking-wider px-3 py-1.5 border border-border text-muted-foreground">{w}</span>
                ))}
              </div>
            </div>
          </motion.div>

          <DailyHoroscope signId={sign.id} signName={sign.name} />

          <motion.div className="pt-8 border-t border-border text-center" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1 }}>
            <button onClick={() => navigate("/")} className="font-mono text-sm tracking-[0.1em] uppercase text-muted-foreground hover:text-foreground transition-colors">
              ← Explore all signs
            </button>
          </motion.div>
        </div>
      </main>
    </div>
  );
};

export default ZodiacDetail;
