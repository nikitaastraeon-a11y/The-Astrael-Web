import { motion, useReducedMotion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import ScrambleText from "./ScrambleText";
import SkyStrip from "./SkyStrip";

const HeroSection = () => {
  const navigate = useNavigate();
  const reduceMotion = useReducedMotion();

  return (
    <section className="relative min-h-[92vh] flex flex-col items-center justify-center px-6 pt-28 pb-20 overflow-hidden">
      <motion.h1
        className="font-tech text-[3.75rem] sm:text-[5.5rem] lg:text-[6rem] xl:text-[7.5rem] font-bold text-foreground leading-[0.88] tracking-[-0.04em] over-stars text-center"
        initial={reduceMotion ? undefined : { opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7 }}
      >
        <ScrambleText text="The Astrael" speed={60} />
      </motion.h1>

      {/* One statement, centered, two lines. Matches the reference exactly
          rather than the longer version this used to carry. */}
      <motion.p
        className="font-display text-2xl md:text-[1.9rem] font-semibold text-foreground/95 leading-[1.4] max-w-[30rem] text-center over-stars mt-7"
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.25, duration: 0.8 }}
      >
        The sky the moment you were born, in plain language.
      </motion.p>

      {/* One CTA. The old secondary "How it works" text link is gone —
          the reference shows a single centered action and nothing beside it. */}
      <motion.div
        className="mt-9"
        initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4, duration: 0.6 }}
      >
        <button
          onClick={() => navigate("/vedic-chart")}
          className="frame-corners px-9 py-3.5 bg-foreground text-background font-mono text-[11px] tracking-[0.2em] uppercase hover:bg-foreground/90 transition-all duration-200"
        >
          Get Your Kundli →
        </button>
      </motion.div>

      {/* Live instrument reading, one line. This replaces both the old
          SkyNowPanel card and the corner-pinned DataHUD: one honest reading
          in one place beats the same numbers shown twice on the page. */}
      <motion.div
        className="mt-14"
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6, duration: 0.8 }}
      >
        <SkyStrip />
      </motion.div>
    </section>
  );
};

export default HeroSection;
