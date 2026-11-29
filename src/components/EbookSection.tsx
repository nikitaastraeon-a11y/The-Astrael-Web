import { motion } from "framer-motion";

const EbookSection = () => {
  return (
    <section className="py-24 md:py-32 px-6 border-t border-border">
      <div className="max-w-4xl mx-auto flex flex-col md:flex-row items-center gap-12 md:gap-20">
        {/* Book SVG Illustration */}
        <motion.div
          className="shrink-0"
          initial={{ opacity: 0, x: -20 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <div className="relative w-[200px] h-[280px] md:w-[240px] md:h-[340px]">
            {/* Book shape */}
            <div className="absolute inset-0 border border-border bg-secondary/30" />
            <div className="absolute left-1 top-1 bottom-1 w-[3px] bg-border" />
            {/* Celestial decoration on cover */}
            <svg
              viewBox="0 0 200 280"
              className="absolute inset-0 w-full h-full"
              fill="none"
            >
              {/* Moon crescent */}
              <motion.circle
                cx="100" cy="100" r="30"
                stroke="currentColor" strokeWidth="0.8"
                className="text-foreground"
                fill="none"
                initial={{ pathLength: 0 }}
                whileInView={{ pathLength: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 1.2, delay: 0.3 }}
              />
              <motion.circle
                cx="112" cy="92" r="26"
                className="fill-background"
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: 0.8 }}
              />
              {/* Stars */}
              {[
                { cx: 60, cy: 70, r: 1.5 },
                { cx: 150, cy: 85, r: 1.2 },
                { cx: 140, cy: 60, r: 1 },
                { cx: 75, cy: 130, r: 1 },
                { cx: 130, cy: 130, r: 1.3 },
                { cx: 55, cy: 110, r: 0.8 },
              ].map((s, i) => (
                <motion.circle
                  key={i}
                  cx={s.cx} cy={s.cy} r={s.r}
                  className="fill-foreground"
                  initial={{ opacity: 0, scale: 0 }}
                  whileInView={{ opacity: 0.6, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.3, delay: 0.5 + i * 0.1 }}
                />
              ))}
              {/* Title on book */}
              <text
                x="100" y="180"
                textAnchor="middle"
                className="fill-foreground font-display"
                fontSize="11"
                fontWeight="300"
                letterSpacing="0.05em"
              >
                Celestial
              </text>
              <text
                x="100" y="196"
                textAnchor="middle"
                className="fill-foreground font-display"
                fontSize="11"
                fontWeight="300"
                letterSpacing="0.05em"
              >
                Blueprint
              </text>
              <line
                x1="70" y1="210" x2="130" y2="210"
                stroke="currentColor" strokeWidth="0.5"
                className="text-muted-foreground"
              />
              <text
                x="100" y="228"
                textAnchor="middle"
                className="fill-muted-foreground"
                fontSize="7"
                letterSpacing="0.1em"
              >
                ASTROLOGY GUIDE
              </text>
            </svg>
          </div>
        </motion.div>

        {/* Content */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.2 }}
        >
          <span className="font-mono text-[10px] tracking-[0.2em] uppercase text-muted-foreground">
            Digital Download
          </span>
          <h2 className="font-display text-3xl md:text-4xl font-bold text-foreground mt-3 mb-4 leading-tight">
            The Celestial Blueprint
          </h2>
          <p className="font-body text-sm text-muted-foreground leading-relaxed mb-6 max-w-md">
            A comprehensive guide to reading your birth chart, understanding planetary transits, 
            and decoding the cosmic patterns that shape your life. 180+ pages of unfiltered 
            astrological wisdom.
          </p>
          <ul className="space-y-2 mb-8">
            {["Birth chart interpretation", "Planetary transit guide", "Moon phase rituals", "Compatibility deep-dives"].map((item) => (
              <li key={item} className="flex items-center gap-2 text-sm text-muted-foreground font-body">
                <span className="w-1 h-1 rounded-full bg-foreground shrink-0" />
                {item}
              </li>
            ))}
          </ul>
          <div className="flex items-center gap-6">
            <a
              href="#"
              className="px-8 py-3 border border-foreground bg-primary text-primary-foreground font-mono text-[11px] tracking-[0.2em] uppercase hover:opacity-80 transition-opacity"
            >
              Get it — $19
            </a>
            <span className="font-mono text-[10px] text-muted-foreground tracking-wide">
              PDF + EPUB
            </span>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default EbookSection;
