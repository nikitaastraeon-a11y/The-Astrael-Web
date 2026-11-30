import { useMemo } from "react";
import { motion } from "framer-motion";
import { Star, Heart, Briefcase, Loader2, AlertCircle } from "lucide-react";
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
        <p className="text-sm text-muted-foreground">
          Reading the stars for {signName}...
        </p>
      </motion.div>
    );
  }

  if (error || !horoscope) {
    return (
      <motion.div
        className="mb-16 flex flex-col items-center justify-center py-12 border border-border bg-card"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
      >
        <AlertCircle size={20} className="text-muted-foreground mb-3" />
        <p className="text-sm text-muted-foreground mb-4">
          {error || "Horoscope unavailable"}
        </p>
        <button
          onClick={() => {
            const cacheKey = `horoscope_${signId}_${new Date().toISOString().split("T")[0]}`;
            localStorage.removeItem(cacheKey);
            window.location.reload();
          }}
          type="button"
          className="al-btn al-ghost al-sm"
        >
          Try again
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
      <p className="al-eyebrow mb-2">{today}</p>
      <h2 className="text-[1.6rem] font-extrabold tracking-tight text-foreground mb-1">
        Today's horoscope
      </h2>
      <p className="text-sm text-muted-foreground mb-8">
        Based on current Vedic planetary transits
      </p>

      {/* Transit highlight */}
      {horoscope.transitHighlight && (
        <motion.div
          className="mb-10 al-panel"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
        >
          <p className="al-label mb-2">
            Transit highlight
          </p>
          <p className="text-base text-foreground leading-relaxed">
            {horoscope.transitHighlight}
          </p>
        </motion.div>
      )}

      {/* General reading */}
      <div className="mb-10">
        <div className="flex items-center gap-2 mb-4">
          <Star size={14} className="text-al-gold" />
          <p className="al-label">
            General
          </p>
        </div>
        <p className="text-base text-foreground/85 leading-relaxed max-w-2xl">
          {horoscope.general}
        </p>
      </div>

      {/* Love & Career grid */}
      <div className="grid md:grid-cols-2 gap-10 mb-10">
        <div>
          <div className="flex items-center gap-2 mb-4">
            <Heart size={14} className="text-al-gold" />
            <p className="al-label">
              Love
            </p>
          </div>
          <p className="text-base text-foreground/85 leading-relaxed">
            {horoscope.love}
          </p>
        </div>
        <div>
          <div className="flex items-center gap-2 mb-4">
            <Briefcase size={14} className="text-al-gold" />
            <p className="al-label">
              Career
            </p>
          </div>
          <p className="text-base text-foreground/85 leading-relaxed">
            {horoscope.career}
          </p>
        </div>
      </div>

      {/* Quick stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 border-l border-t border-border bg-card">
        {[
          { label: "Lucky number", value: horoscope.luckyNumber.toString() },
          { label: "Lucky colour", value: horoscope.luckyColor },
          { label: "Mood", value: horoscope.mood },
          { label: "Best match", value: horoscope.compatibility },
        ].map((stat, i) => (
          <motion.div
            key={stat.label}
            className="p-5 text-center border-r border-b border-border"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 + i * 0.1 }}
          >
            <p className="al-label text-[.68rem] mb-2">
              {stat.label}
            </p>
            <p className="text-lg font-bold text-foreground">{stat.value}</p>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
};

export default DailyHoroscope;
