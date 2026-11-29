import { motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";

const testimonials = [
  { text: "I came expecting predictions. I left with something far more valuable: understanding of myself.", author: "A.", context: "Listening session" },
  { text: "For the first time, someone just listened. No remedies, no judgment. Just clarity.", author: "S.", context: "Listening session" },
  { text: "The patterns she showed me in my chart were things I'd been feeling but couldn't articulate.", author: "R.", context: "Birth chart reading" },
  { text: "I was sceptical about astrology. This changed my mind. It's not what I thought it was.", author: "M.", context: "First-time client" },
];

const TestimonialsSection = () => {
  const [current, setCurrent] = useState(0);
  const intervalRef = useRef<ReturnType<typeof setInterval>>();

  useEffect(() => {
    intervalRef.current = setInterval(() => setCurrent((c) => (c + 1) % testimonials.length), 5000);
    return () => clearInterval(intervalRef.current);
  }, []);

  return (
    <section className="py-28 md:py-36 px-6">
      <div className="max-w-xl mx-auto text-center reading-veil">
        <motion.p
          className="font-mono text-[9px] tracking-[0.35em] uppercase text-muted-foreground/60 mb-8 over-stars"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
        >
          ✦ ── people who came, and stayed ── ✦
        </motion.p>

        <motion.div
          key={current}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="min-h-[120px] flex flex-col items-center justify-center"
        >
          <span className="font-display text-4xl text-foreground/20 leading-none mb-1 block">"</span>
          <p className="font-display text-xl md:text-2xl text-foreground mb-4 leading-[1.55] max-w-md over-stars">
            {testimonials[current].text}
          </p>
          <p className="font-mono text-xs tracking-[0.15em] uppercase text-muted-foreground over-stars">
            — {testimonials[current].author} · {testimonials[current].context}
          </p>
        </motion.div>

        <div className="flex items-center justify-center gap-2.5 mt-6">
          {testimonials.map((_, i) => (
            <button
              key={i}
              onClick={() => setCurrent(i)}
              className={`w-1.5 h-1.5 rounded-full transition-all duration-300 ${i === current ? "bg-foreground scale-[1.6]" : "bg-border hover:bg-muted-foreground"}`}
              aria-label={`Testimonial ${i + 1}`}
            />
          ))}
        </div>
      </div>
    </section>
  );
};

export default TestimonialsSection;
