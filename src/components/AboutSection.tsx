import { motion } from "framer-motion";
import ScrambleText from "./ScrambleText";

const pillars = [
  {
    glyph: "☽",
    title: "Clarity",
    text: "Not what happens next, but why this keeps happening. The cycle you can't seem to step out of, named.",
  },
  {
    glyph: "✦",
    title: "Self-Awareness",
    text: "The parts of you that show up uninvited. Your chart doesn't judge them. It just explains where they live.",
  },
  {
    glyph: "◯",
    title: "Permission",
    text: "To stop performing okay. To move with your own timing instead of everyone else's calendar.",
  },
];

const AboutSection = () => {
  return (
    <section id="about" className="py-28 md:py-36 px-6 relative">
      <div className="max-w-5xl mx-auto reading-veil">
        <div className="max-w-2xl mx-auto text-center">
          <motion.p
            className="flex items-center justify-center gap-2.5 font-mono text-[10px] tracking-[0.28em] uppercase text-muted-foreground mb-5 over-stars"
            initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }}
          >
            <span className="text-foreground/55">§ 01</span>
            <span className="text-foreground/30">✦</span>
            <ScrambleText text="WHAT ASTROLOGY ACTUALLY IS" />
          </motion.p>

          <motion.h2
            className="font-display text-3xl md:text-5xl font-bold text-foreground mb-6 leading-[1.15] over-stars"
            initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }} transition={{ duration: 0.6 }}
          >
            It was never about<br />
            <span className="font-semibold text-foreground">telling your future.</span>
          </motion.h2>

          <motion.p
            className="font-body text-base text-muted-foreground leading-[1.9] max-w-lg mx-auto mb-16 over-stars"
            initial={{ opacity: 0 }} whileInView={{ opacity: 1 }}
            viewport={{ once: true }} transition={{ delay: 0.15 }}
          >
            The oldest astrologers weren't fortune tellers. They were record keepers
            who watched the sky to understand the season they stood in. The Astrael does
            the same with the season of <em className="text-foreground/90 not-italic">you</em>.
            A mirror, not a verdict.
          </motion.p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {pillars.map((item, i) => (
            <motion.div
              key={item.title}
              className="text-center px-5 py-9 border border-border/60 glass-card hover:border-foreground/25 transition-colors duration-300"
              initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }} transition={{ delay: i * 0.1, duration: 0.5 }}
            >
              <span className="text-3xl mb-4 block text-foreground/60">{item.glyph}</span>
              <h3 className="font-display text-2xl font-bold text-foreground mb-3">{item.title}</h3>
              <p className="font-body text-[15px] text-muted-foreground leading-[1.75]">{item.text}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default AboutSection;
