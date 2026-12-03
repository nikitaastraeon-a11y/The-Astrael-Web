import { motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";

const quotes = [
  { text: "The stars don't lie.", source: "The New Yorker" },
  { text: "Disconcertingly accurate.", source: "Vogue" },
  { text: "Minimalist, slick, and of-the-moment.", source: "Financial Times" },
  { text: "Something of a godsend.", source: "Vanity Fair" },
  { text: "The very best app.", source: "Gizmodo" },
];

const PressSection = () => {
  const [current, setCurrent] = useState(0);
  const intervalRef = useRef<ReturnType<typeof setInterval> | undefined>(undefined);

  useEffect(() => {
    intervalRef.current = setInterval(() => {
      setCurrent((c) => (c + 1) % quotes.length);
    }, 3500);
    return () => clearInterval(intervalRef.current);
  }, []);

  return (
    <section className="py-32 px-6 border-t border-border">
      <div className="max-w-3xl mx-auto text-center">
        <motion.div
          key={current}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.5 }}
          className="min-h-[120px] flex flex-col items-center justify-center"
        >
          <h3 className="font-display text-3xl md:text-4xl text-foreground mb-4">
            "{quotes[current].text}"
          </h3>
          <p className="font-mono text-[11px] tracking-[0.2em] uppercase text-muted-foreground">
            {quotes[current].source}
          </p>
        </motion.div>

        <div className="flex items-center justify-center gap-2 mt-8">
          {quotes.map((_, i) => (
            <button
              key={i}
              onClick={() => setCurrent(i)}
              className={`w-1.5 h-1.5 rounded-full transition-colors ${
                i === current ? "bg-foreground" : "bg-border"
              }`}
              aria-label={`Quote ${i + 1}`}
            />
          ))}
        </div>
      </div>
    </section>
  );
};

export default PressSection;
