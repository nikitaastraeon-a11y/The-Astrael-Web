import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import Navbar from "@/components/Navbar";

const AboutMe = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="pt-28 pb-20 px-6">
        <div className="max-w-3xl mx-auto">
          <motion.button
            onClick={() => navigate("/")}
            className="flex items-center gap-2 font-mono text-sm tracking-[0.1em] uppercase text-muted-foreground hover:text-foreground transition-colors mb-16"
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
          >
            <ArrowLeft size={16} />
            Back
          </motion.button>

          <motion.p
            className="font-mono text-sm tracking-[0.2em] uppercase text-muted-foreground mb-6"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            About Me
          </motion.p>

          <motion.h1
            className="font-display text-4xl md:text-6xl font-bold text-foreground mb-12 leading-tight"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            The person behind<br />the practice.
          </motion.h1>

          <motion.div
            className="space-y-8 font-body text-base md:text-lg text-muted-foreground leading-relaxed"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
          >
            <p>
              I didn't come to astrology looking for answers. I came looking for questions — better ones. 
              The kind that help you understand why you feel stuck, why certain patterns keep repeating, 
              and why some phases of life feel heavier than others.
            </p>

            <p>
              My approach is rooted in honesty. I don't do predictions. I don't sell remedies. 
              I don't promise that wearing a particular stone will fix your life. What I do is sit with you, 
              look at the cosmic architecture of your chart, and help you see the patterns that are already playing out.
            </p>

            <p>
              Sometimes, that means just listening. Sometimes, people don't need an astrologer — they need 
              someone who can hold space while they process what they're going through. The moon cycles, 
              the transits, the planetary periods — they're all just frameworks for the real work: 
              <em> understanding yourself</em>.
            </p>

            <div className="border-t border-border pt-8 mt-12">
              <h2 className="font-display text-2xl font-bold text-foreground mb-4">My Motive</h2>
              <p>
                To strip astrology of its superstition and bring it back to what it was meant to be — 
                a tool for self-reflection. Not a crutch, not an escape, but a mirror. 
                I want to help people stop asking "what will happen to me?" and start asking 
                "what is this trying to teach me?"
              </p>
            </div>

            <div className="border-t border-border pt-8">
              <h2 className="font-display text-2xl font-bold text-foreground mb-4">What This Is Not</h2>
              <ul className="space-y-3">
                {[
                  "Not prediction-based astrology",
                  "Not about remedies, gemstones, or rituals",
                  "Not about creating dependency or false hope",
                  "Not fortune-telling or fear-mongering",
                ].map((item) => (
                  <li key={item} className="flex items-start gap-3">
                    <span className="text-foreground mt-0.5">—</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="border-t border-border pt-8">
              <h2 className="font-display text-2xl font-bold text-foreground mb-4">What This Is</h2>
              <ul className="space-y-3">
                {[
                  "A space for self-retrospection and clarity",
                  "Pattern recognition through birth charts and transits",
                  "Understanding life cycles through planetary periods (dashas)",
                  "Honest, grounded conversation about where you are and why",
                ].map((item) => (
                  <li key={item} className="flex items-start gap-3">
                    <span className="text-foreground mt-0.5">✦</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </motion.div>

          <motion.div
            className="mt-16 pt-8 border-t border-border"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
          >
            <a
              href="/#services"
              className="inline-block px-8 py-3 border border-foreground bg-primary text-primary-foreground font-mono text-sm tracking-[0.15em] uppercase hover:opacity-80 transition-opacity"
            >
              Book a Session →
            </a>
          </motion.div>
        </div>
      </main>
    </div>
  );
};

export default AboutMe;
