import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { zodiacSigns } from "@/data/zodiacData";
import ConstellationSVG from "@/components/ConstellationSVG";
import ScrambleText from "@/components/ScrambleText";

const ZodiacSection = () => {
  const navigate = useNavigate();

  return (
    <section id="signs" className="py-28 md:py-36 px-6 relative overflow-hidden">
      <div className="max-w-4xl mx-auto relative reading-veil">

        <motion.p
          className="flex items-center justify-center gap-2.5 font-mono text-[10px] tracking-[0.28em] uppercase text-muted-foreground mb-3 over-stars"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
        >
          <span className="text-foreground/55">§ 02</span>
          <span className="text-foreground/30">✦</span>
          <ScrambleText text="12 RĀŚI · THE REAL CONSTELLATIONS" />
        </motion.p>

        <motion.h2
          className="text-center font-display text-3xl md:text-5xl font-bold text-foreground mb-3 over-stars"
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          Your sign is a <span className="font-semibold text-foreground">place in the sky</span>
        </motion.h2>

        <motion.p
          className="text-center font-body text-sm text-muted-foreground mb-12 max-w-md mx-auto leading-[1.8] over-stars"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ delay: 0.1 }}
        >
          Not a personality quiz. It's the real band of stars the Moon was crossing
          when you arrived. Trace any one to read what it carries.
        </motion.p>

        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-px bg-border/40 border border-border/40">
          {zodiacSigns.map((sign, i) => (
            <motion.button
              key={sign.id}
              onClick={() => navigate(`/zodiac/${sign.id}`)}
              className="group flex flex-col items-center gap-2 py-6 px-2 glass-card hover:bg-secondary/70 transition-all duration-300 cursor-pointer relative overflow-hidden"
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.03, duration: 0.35 }}
            >
              {/* Constellation SVG — replaces purple emoji */}
              <div className="relative z-10 opacity-70 group-hover:opacity-100 transition-all duration-300 group-hover:scale-105">
                <ConstellationSVG
                  stars={sign.stars}
                  lines={sign.lines}
                  size={56}
                  animate={false}
                />
              </div>

              <span className="font-mono text-[11px] tracking-[0.1em] uppercase text-foreground/85 group-hover:text-foreground transition-colors relative z-10">
                {sign.name}
              </span>
              <span className="font-mono text-[10px] text-muted-foreground group-hover:text-foreground/80 transition-colors relative z-10">
                {sign.element}
              </span>
              <span className="font-mono text-[10px] text-foreground/0 group-hover:text-foreground/40 transition-colors duration-200 relative z-10">
                →
              </span>
            </motion.button>
          ))}
        </div>

        {/* Bottom annotation */}
        <motion.p
          className="font-mono text-[9px] tracking-[0.28em] text-muted-foreground/50 text-center mt-6"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ delay: 0.4 }}
        >
          TROPICAL SIGNS SHOWN AS SIDEREAL RASI · SHIFT −23° LAHIRI
        </motion.p>
      </div>
    </section>
  );
};

export default ZodiacSection;
