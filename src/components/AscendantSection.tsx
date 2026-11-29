import { motion } from "framer-motion";
import ScrambleText from "./ScrambleText";
import RisingSignScene from "./RisingSignScene";

const AscendantSection = () => {
  return (
    <section id="ascendant" className="py-28 md:py-36 px-6 relative">
      <div className="max-w-3xl mx-auto reading-veil">

        <motion.p
          className="flex items-center justify-center gap-2.5 font-mono text-[10px] tracking-[0.28em] uppercase text-muted-foreground mb-5 over-stars"
          initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }}
        >
          <span className="text-foreground/55">§ 03</span>
          <span className="text-foreground/30">✦</span>
          <ScrambleText text="THE RISING SIGN · YOUR LAGNA" />
        </motion.p>

        <motion.h2
          className="text-center font-display text-3xl md:text-5xl font-bold text-foreground mb-5 over-stars"
          initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }} transition={{ duration: 0.6 }}
        >
          A snapshot of the <span className="font-semibold text-foreground">eastern sky</span>
        </motion.h2>

        <motion.p
          className="text-center font-body text-base text-muted-foreground leading-[1.9] max-w-xl mx-auto mb-12 over-stars"
          initial={{ opacity: 0 }} whileInView={{ opacity: 1 }}
          viewport={{ once: true }} transition={{ delay: 0.15 }}
        >
          Your chart is a photograph of the sky the instant you were born, taken
          from your exact spot on Earth. One zodiac sign was climbing over the
          eastern horizon at that minute. That sign becomes your{" "}
          <em className="text-foreground/90 not-italic">Lagna</em>, your ascendant,
          and the entire chart is read from there.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }} transition={{ duration: 0.7 }}
        >
          <RisingSignScene />
        </motion.div>
      </div>
    </section>
  );
};

export default AscendantSection;
