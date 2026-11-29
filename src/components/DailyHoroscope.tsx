import { useMemo } from "react";
import { motion } from "framer-motion";
import { Star, Heart, Briefcase, Sparkles, Loader2, AlertCircle } from "lucide-react";
import { usePlanetaryPositions } from "@/hooks/usePlanetaryPositions";
import { buildReading } from "@/lib/readings";
import { SIGN_NAMES } from "@/lib/vedic";

interface DailyHoroscopeProps {
  signId: string;
  signName: string;
}

interface HoroscopeData {
  general: string;
  love: string;
  career: string;
  luckyNumber: number;
  luckyColor: string;
  mood: string;
  compatibility: string;
  transitHighlight?: string;
}

const DailyHoroscope = ({ signId, signName }: DailyHoroscopeProps) => {
  const { planets, loading, error: fetchError } = usePlanetaryPositions();

  const today = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  // Resolve the numeric sign id (1..12) from the name, then build the reading
  // entirely from today's live transits — The Astrael’s own engine, no external API.
  const horoscope: HoroscopeData | null = useMemo(() => {
    if (!planets.length) return null;
    const num = SIGN_NAMES.indexOf(signName);
    if (num < 1) return null;
    const r = buildReading(num, planets);
    return {
      general: r.general,
      love: r.love,
      career: r.career,
      luckyNumber: r.luckyNumber,
      luckyColor: r.luckyColor,
      mood: r.mood,
      compatibility: r.bestMatch,
      transitHighlight: r.advice,
    };
  }, [planets, signName]);

  const error = fetchError && !horoscope ? "Could not load today's transits." : null;

  if (loading) {
    return (
      <motion.div
        className="mb-16 flex flex-col items-center justify-center py-16"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
      >
        <Loader2 size={24} className="text-muted-foreground animate-spin mb-4" />
        <p className="font-mono text-xs tracking-[0.15em] uppercase text-muted-foreground">
          Reading the stars for {signName}...
        </p>
      </motion.div>
    );
  }

  if (error || !horoscope) {
    return (
      <motion.div
        className="mb-16 flex flex-col items-center justify-center py-12 border border-border rounded-sm"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
      >
        <AlertCircle size={20} className="text-muted-foreground mb-3" />
        <p className="font-mono text-xs tracking-wider text-muted-foreground mb-4">
          {error || "Horoscope unavailable"}
        </p>
        <button
          onClick={() => {
            const cacheKey = `horoscope_${signId}_${new Date().toISOString().split("T")[0]}`;
            localStorage.removeItem(cacheKey);
            window.location.reload();
          }}
          className="font-mono text-xs tracking-wider px-4 py-2 border border-border text-foreground hover:bg-secondary/50 transition-colors"
        >
          Try Again
        </button>
      </motion.div>
    );
  }

  return (
    <motion.div
      className="mb-16"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.3 }}
    >
      <div className="flex items-center gap-3 mb-2">
        <Sparkles size={14} className="text-muted-foreground" />
        <p className="font-mono text-sm tracking-[0.2em] uppercase text-muted-foreground">
          Today's Horoscope
        </p>
      </div>
      <p className="font-mono text-xs tracking-wider text-muted-foreground mb-4">
        {today}
      </p>
      <p className="font-mono text-xs tracking-wider text-muted-foreground/60 mb-8">
        Based on current Vedic planetary transits
      </p>

      {/* Transit highlight */}
      {horoscope.transitHighlight && (
        <motion.div
          className="mb-10 p-4 border border-border bg-secondary/20"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
        >
          <p className="font-mono text-xs tracking-[0.15em] uppercase text-muted-foreground mb-2">
            ✦ Transit Highlight
          </p>
          <p className="font-body text-base text-foreground leading-relaxed">
            {horoscope.transitHighlight}
          </p>
        </motion.div>
      )}

      {/* General reading */}
      <div className="mb-10">
        <div className="flex items-center gap-2 mb-4">
          <Star size={14} className="text-foreground opacity-60" />
          <p className="font-mono text-xs tracking-[0.15em] uppercase text-foreground">
            General
          </p>
        </div>
        <p className="font-body text-base text-muted-foreground leading-relaxed max-w-2xl">
          {horoscope.general}
        </p>
      </div>

      {/* Love & Career grid */}
      <div className="grid md:grid-cols-2 gap-10 mb-10">
        <div>
          <div className="flex items-center gap-2 mb-4">
            <Heart size={14} className="text-foreground opacity-60" />
            <p className="font-mono text-xs tracking-[0.15em] uppercase text-foreground">
              Love
            </p>
          </div>
          <p className="font-body text-base text-muted-foreground leading-relaxed">
            {horoscope.love}
          </p>
        </div>
        <div>
          <div className="flex items-center gap-2 mb-4">
            <Briefcase size={14} className="text-foreground opacity-60" />
            <p className="font-mono text-xs tracking-[0.15em] uppercase text-foreground">
              Career
            </p>
          </div>
          <p className="font-body text-base text-muted-foreground leading-relaxed">
            {horoscope.career}
          </p>
        </div>
      </div>

      {/* Quick stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 border border-border">
        {[
          { label: "Lucky Number", value: horoscope.luckyNumber.toString() },
          { label: "Lucky Color", value: horoscope.luckyColor },
          { label: "Mood", value: horoscope.mood },
          { label: "Best Match", value: horoscope.compatibility },
        ].map((stat, i) => (
          <motion.div
            key={stat.label}
            className={`p-5 text-center ${i < 3 ? "border-r border-border" : ""}`}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 + i * 0.1 }}
          >
            <p className="font-mono text-xs tracking-[0.15em] uppercase text-muted-foreground mb-2">
              {stat.label}
            </p>
            <p className="font-display text-lg text-foreground">{stat.value}</p>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
};

export default DailyHoroscope;
