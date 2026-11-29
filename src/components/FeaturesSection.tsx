import { motion } from "framer-motion";

const features = [
  {
    title: "Understand your birth chart",
    description:
      "Unlike broad magazine horoscopes that only use your sun sign, we use a complete picture of the sky when and where you were born to generate your full birth chart.",
    cta: "Get your chart",
  },
  {
    title: "Better together",
    description:
      "Keep track of your friends, see what's up with them astrologically if they're having a bad day, and see whether you're fated to connect.",
    cta: "Explore compatibility",
  },
  {
    title: "Real-time insights",
    description:
      "We track exactly where the planets are right now and use proprietary technology to generate super-accurate horoscopes. Know what to expect as the stars move.",
    cta: "Read today's horoscope",
  },
];

const FeaturesSection = () => {
  return (
    <section id="features" className="border-t border-border">
      {features.map((feature, i) => (
        <motion.div
          key={feature.title}
          className="py-24 md:py-32 px-6 border-b border-border"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <div className="max-w-3xl mx-auto flex flex-col md:flex-row items-start gap-8 md:gap-16">
            {/* Number */}
            <span className="font-mono text-[11px] text-muted-foreground tracking-widest shrink-0 pt-2">
              0{i + 1}
            </span>

            <div>
              <h2 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-6 leading-tight">
                {feature.title}
              </h2>
              <p className="font-body text-sm text-muted-foreground leading-relaxed mb-8 max-w-lg">
                {feature.description}
              </p>
              <a
                href="#"
                className="font-mono text-[11px] tracking-[0.15em] uppercase text-foreground border-b border-foreground pb-1 hover:text-muted-foreground hover:border-muted-foreground transition-colors"
              >
                {feature.cta} →
              </a>
            </div>
          </div>
        </motion.div>
      ))}
    </section>
  );
};

export default FeaturesSection;
