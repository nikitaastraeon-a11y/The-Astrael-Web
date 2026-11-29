import { motion } from "framer-motion";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";

const NewsletterSection = () => {
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firstName.trim() || !lastName.trim() || !email.trim()) return;

    setLoading(true);
    setError("");

    const { error: dbError } = await supabase
      .from("newsletter_subscribers")
      .insert({ first_name: firstName.trim(), last_name: lastName.trim(), email: email.trim().toLowerCase() });

    if (dbError) {
      if (dbError.code === "23505") {
        setError("This email is already subscribed ✦");
      } else {
        setError("Something went wrong. Please try again.");
      }
      setLoading(false);
      return;
    }

    setSubmitted(true);
    setFirstName("");
    setLastName("");
    setEmail("");
    setLoading(false);
  };

  const inputClass =
    "w-full px-3.5 py-2.5 border border-border bg-background font-mono text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-foreground transition-colors";

  return (
    <section id="newsletter" className="py-28 md:py-36 px-6 relative">
      <div className="max-w-4xl mx-auto reading-veil grid lg:grid-cols-2 gap-10 lg:gap-16 items-center">
        <div className="text-center lg:text-left">
        <motion.div
          className="flex items-center justify-center lg:justify-start gap-1.5 mb-5"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
        >
          {["🌑", "🌒", "🌓", "🌔", "🌕", "🌖", "🌗", "🌘"].map((moon, i) => (
            <span key={i} className="text-xs opacity-40">{moon}</span>
          ))}
        </motion.div>

        <motion.h2
          className="font-display text-2xl md:text-4xl font-bold text-foreground mb-3 over-stars"
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          A letter from the <span className="font-semibold text-foreground">sky</span>, weekly
        </motion.h2>

        <motion.p
          className="font-body text-sm text-muted-foreground leading-[1.8] mb-2.5 max-w-sm mx-auto lg:mx-0 over-stars"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ delay: 0.1 }}
        >
          What the Moon's doing, where the heavy days fall, and the quiet windows
          worth protecting. Every Monday from <strong className="text-foreground font-medium">1st April</strong>.
        </motion.p>

        <motion.p
          className="font-mono text-xs tracking-[0.15em] uppercase text-foreground mb-6"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ delay: 0.2 }}
        >
          ✦ Free for the first 200 subscribers
        </motion.p>
        </div>

        <div className="text-center lg:text-left">
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.25 }}
        >
          {submitted ? (
            <motion.p className="font-mono text-sm tracking-[0.1em] uppercase text-foreground" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              ✦ You're in. Check your inbox starting April 1st.
            </motion.p>
          ) : (
            <form onSubmit={handleSubmit} className="flex flex-col gap-2">
              <div className="flex gap-2">
                <input
                  type="text"
                  required
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  placeholder="First name"
                  maxLength={100}
                  className={inputClass}
                />
                <input
                  type="text"
                  required
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  placeholder="Last name"
                  maxLength={100}
                  className={inputClass}
                />
              </div>
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="your@email.com"
                  maxLength={255}
                  className={`sm:flex-1 ${inputClass}`}
                />
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full sm:w-auto px-6 py-2.5 bg-foreground text-background font-mono text-xs tracking-[0.15em] uppercase hover:bg-foreground/90 transition-colors shrink-0 disabled:opacity-50"
                >
                  {loading ? "..." : "Subscribe"}
                </button>
              </div>
              {error && (
                <p className="font-mono text-xs text-destructive">{error}</p>
              )}
            </form>
          )}
        </motion.div>

        <motion.p
          className="font-mono text-xs text-muted-foreground mt-3 tracking-wide"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ delay: 0.35 }}
        >
          Free · Unsubscribe anytime · No spam, only stars
        </motion.p>
        </div>
      </div>
    </section>
  );
};

export default NewsletterSection;
