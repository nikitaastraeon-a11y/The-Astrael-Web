import { motion } from "framer-motion";
import ScrambleText from "./ScrambleText";

const services = [
  {
    id: "listening",
    num: "01",
    icon: "☽",
    title: "Listening Session",
    subtitle: "Clarity & Understanding",
    description:
      "A space to be heard. We explore why things are happening, recognise patterns through daily rhythms, astrology, and moon cycles.",
    available: true,
    pricing: [
      { duration: "20 min", usd: "$12", inr: "₹999" },
      { duration: "40 min", usd: "$20", inr: "₹1,699" },
    ],
    calendlyUrl: "#",
  },
  {
    id: "birthchart",
    num: "02",
    icon: "✦",
    title: "Birth Chart & Dashas",
    subtitle: "Deep Internal Insights",
    description:
      "A comprehensive reading of your birth chart, dashas, and transits. Understand the deeper architecture of your life.",
    available: false,
    comingSoon: true,
  },
  {
    id: "void",
    num: "03",
    icon: "◯",
    title: "Tackling the Void",
    subtitle: "Navigating Emptiness",
    description:
      "For moments when nothing makes sense. We work through it together using astrological timing and self-reflection.",
    available: false,
    comingSoon: true,
  },
];

const ServicesSection = () => {
  return (
    <section id="services" className="py-28 md:py-36 px-6 relative">
      <div className="max-w-5xl mx-auto reading-veil grid lg:grid-cols-[0.85fr_1.15fr] gap-10 lg:gap-16 items-start">
        <div className="lg:sticky lg:top-28 text-center lg:text-left">
          <motion.p
            className="flex items-center justify-center lg:justify-start gap-2.5 font-mono text-[10px] tracking-[0.28em] uppercase text-muted-foreground mb-4 over-stars"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
          >
            <span className="text-foreground/55">§ 04</span>
            <span className="text-foreground/30">✦</span>
            <ScrambleText text="SIT WITH SOMEONE" />
          </motion.p>
          <motion.h2
            className="font-display text-3xl md:text-5xl font-bold text-foreground mb-4 over-stars"
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            Ways to be <span className="font-semibold text-foreground">heard</span>
          </motion.h2>
          <motion.p
            className="font-body text-base text-muted-foreground max-w-sm mx-auto lg:mx-0 leading-[1.8] over-stars"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
          >
            No promises I can't keep. No remedies to buy. Just an honest read of the
            patterns you're already living inside.
          </motion.p>
        </div>

        <div className="divide-y divide-border">
          {services.map((service, i) => (
            <motion.div
              key={service.id}
              className="py-8 first:pt-0 last:pb-0"
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08, duration: 0.5 }}
            >
              <div className="flex items-start gap-4 mb-2">
                <span className="font-mono text-xs text-muted-foreground/50 pt-1">{service.num}</span>
                <div className="flex-1">
                  <div className="flex items-center gap-2.5 mb-1.5">
                    <span className="text-lg text-foreground/65">{service.icon}</span>
                    <h3 className="font-display text-2xl font-bold text-foreground">{service.title}</h3>
                    {service.comingSoon && (
                      <span className="font-mono text-[10px] tracking-[0.15em] uppercase px-2 py-0.5 border border-border text-muted-foreground">
                        Soon
                      </span>
                    )}
                  </div>
                  <p className="font-mono text-[11px] tracking-[0.1em] uppercase text-muted-foreground mb-3">{service.subtitle}</p>
                  <p className="font-body text-[15px] text-muted-foreground leading-[1.75] max-w-md">{service.description}</p>

                  {service.available && service.pricing && (
                    <div className="mt-5 flex flex-wrap items-end gap-3">
                      {service.pricing.map((p) => (
                        <div key={p.duration} className="border border-border px-4 py-3 text-center bg-secondary/20">
                          <p className="font-mono text-xs tracking-[0.1em] uppercase text-muted-foreground mb-1">{p.duration}</p>
                          <p className="font-display text-lg text-foreground leading-none">{p.usd}</p>
                          <p className="font-mono text-xs text-muted-foreground mt-0.5">{p.inr}</p>
                        </div>
                      ))}
                      <a
                        href={service.calendlyUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-6 py-2.5 bg-foreground text-background font-mono text-xs tracking-[0.15em] uppercase hover:bg-foreground/90 transition-colors"
                      >
                        Book →
                      </a>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default ServicesSection;
