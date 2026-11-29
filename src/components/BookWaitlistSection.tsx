import { motion } from "framer-motion";
import { useState } from "react";

const BookWaitlistSection = () => {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (email.trim()) {
      setSubmitted(true);
      setEmail("");
    }
  };

  return (
    <section id="book" className="py-28 md:py-36 px-6">
      <div className="max-w-2xl mx-auto flex flex-col md:flex-row items-center gap-10 md:gap-14 reading-veil">
        {/* Minimal book illustration */}
        <motion.div
          className="shrink-0"
          initial={{ opacity: 0, x: -16 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <div className="relative w-[160px] h-[220px] border border-border glass-card frame-corners">
            <div className="absolute left-1 top-1 bottom-1 w-[2px] bg-border" />
            <div className="flex flex-col items-center justify-center h-full gap-3 px-4">
              <div className="w-8 h-8 rounded-full border border-foreground/20 flex items-center justify-center">
                <span className="text-foreground/40 text-xs">✦</span>
              </div>
              <span className="font-display text-[11px] text-foreground text-center leading-tight">Celestial<br/>Blueprint</span>
              <div className="w-8 h-px bg-border" />
              <span className="font-mono text-[7px] tracking-[0.15em] uppercase text-muted-foreground">Coming Soon</span>
            </div>
          </div>
        </motion.div>

        {/* Content */}
        <motion.div
          className="flex-1"
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.1 }}
        >
          <span className="font-mono text-[9px] tracking-[0.25em] uppercase text-muted-foreground">Upcoming Book</span>
          <h2 className="font-display text-2xl md:text-3xl font-bold text-foreground mt-1.5 mb-3">The Celestial Blueprint</h2>
          <p className="font-body text-[13px] text-muted-foreground leading-[1.7] mb-5 max-w-sm">
            A guide to reading your birth chart, planetary transits, and the cosmic patterns that shape your life.
          </p>

          {submitted ? (
            <motion.p className="font-mono text-[10px] tracking-[0.15em] uppercase text-foreground" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              ✦ You're on the list.
            </motion.p>
          ) : (
            <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row items-stretch gap-2 max-w-sm">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="your@email.com"
                className="flex-1 px-3.5 py-2.5 border border-border bg-transparent font-mono text-[11px] text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-foreground transition-colors"
              />
              <button type="submit" className="px-5 py-2.5 bg-foreground text-background font-mono text-[10px] tracking-[0.2em] uppercase hover:bg-foreground/90 transition-colors shrink-0">
                Join Waitlist
              </button>
            </form>
          )}
        </motion.div>
      </div>
    </section>
  );
};

export default BookWaitlistSection;
