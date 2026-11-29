import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Download, ArrowRight, Check } from "lucide-react";

interface EmailGateModalProps {
  isOpen: boolean;
  onClose: () => void;
  productTitle: string;
  downloadUrl: string;
  storageKey: string; // localStorage key to remember the email
}

type Stage = "form" | "ready";

const EmailGateModal = ({
  isOpen,
  onClose,
  productTitle,
  downloadUrl,
  storageKey,
}: EmailGateModalProps) => {
  const [stage, setStage] = useState<Stage>("form");
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  // If user already submitted their email before, skip straight to ready
  useEffect(() => {
    if (isOpen) {
      const saved = localStorage.getItem(storageKey);
      if (saved) {
        setEmail(saved);
        setStage("ready");
      } else {
        setStage("form");
        setEmail("");
        setError("");
      }
      setTimeout(() => inputRef.current?.focus(), 120);
    }
  }, [isOpen, storageKey]);

  // Close on Escape
  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onClose]);

  const validate = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim());

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate(email)) {
      setError("Please enter a valid email address.");
      return;
    }
    setError("");
    setLoading(true);

    // Small artificial delay so the state change feels intentional
    await new Promise((r) => setTimeout(r, 600));

    localStorage.setItem(storageKey, email.trim());
    setLoading(false);
    setStage("ready");
  };

  const triggerDownload = () => {
    const a = document.createElement("a");
    a.href = downloadUrl;
    a.download = "Vedic-Astrology-Cheat-Sheet-Astraeon.html";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />

          {/* Panel */}
          <motion.div
            className="fixed z-50 inset-0 flex items-center justify-center p-6"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              className="relative w-full max-w-md bg-background border border-border"
              initial={{ opacity: 0, y: 20, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.97 }}
              transition={{ type: "spring", stiffness: 300, damping: 28 }}
              onClick={(e) => e.stopPropagation()}
            >
              {/* Close */}
              <button
                onClick={onClose}
                className="absolute top-4 right-4 p-1.5 text-muted-foreground hover:text-foreground transition-colors"
                aria-label="Close"
              >
                <X size={16} />
              </button>

              <div className="px-8 pt-8 pb-7">
                {/* Eyebrow */}
                <p className="font-mono text-[10px] tracking-[0.28em] uppercase text-muted-foreground mb-5">
                  Free Resource &nbsp;✦&nbsp; Astraeon
                </p>

                <AnimatePresence mode="wait">
                  {/* ── FORM STAGE ── */}
                  {stage === "form" && (
                    <motion.div
                      key="form"
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.2 }}
                    >
                      <h2 className="font-display text-2xl font-bold text-foreground leading-snug mb-2">
                        {productTitle}
                      </h2>
                      <p className="font-body text-sm text-muted-foreground leading-relaxed mb-7">
                        Enter your email and the download opens immediately.
                        No spam — just occasional free resources like this one.
                      </p>

                      <form onSubmit={handleSubmit} noValidate>
                        <div className="mb-4">
                          <label
                            htmlFor="gate-email"
                            className="block font-mono text-[10px] tracking-[0.2em] uppercase text-muted-foreground mb-2"
                          >
                            Your Email
                          </label>
                          <input
                            id="gate-email"
                            ref={inputRef}
                            type="email"
                            value={email}
                            onChange={(e) => { setEmail(e.target.value); setError(""); }}
                            placeholder="you@example.com"
                            className="w-full bg-transparent border border-border px-4 py-3 font-body text-sm text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:border-foreground/60 transition-colors"
                            disabled={loading}
                          />
                          {error && (
                            <p className="mt-2 font-mono text-[10px] text-foreground/60">{error}</p>
                          )}
                        </div>

                        <button
                          type="submit"
                          disabled={loading || !email}
                          className="w-full flex items-center justify-center gap-2 bg-foreground text-background font-mono text-[11px] tracking-[0.18em] uppercase px-6 py-3.5 hover:bg-foreground/85 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          {loading ? (
                            <span className="flex items-center gap-2">
                              <span className="h-3 w-3 border border-background/60 border-t-background rounded-full animate-spin" />
                              One moment...
                            </span>
                          ) : (
                            <>
                              Get Free Download
                              <ArrowRight size={13} />
                            </>
                          )}
                        </button>
                      </form>
                    </motion.div>
                  )}

                  {/* ── READY STAGE ── */}
                  {stage === "ready" && (
                    <motion.div
                      key="ready"
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.2 }}
                    >
                      <div className="flex items-center gap-2.5 mb-5">
                        <div className="flex-shrink-0 w-6 h-6 border border-foreground/30 flex items-center justify-center">
                          <Check size={13} />
                        </div>
                        <p className="font-mono text-[10px] tracking-[0.18em] uppercase text-foreground/70">
                          Your download is ready
                        </p>
                      </div>

                      <h2 className="font-display text-2xl font-bold text-foreground leading-snug mb-2">
                        {productTitle}
                      </h2>
                      <p className="font-body text-sm text-muted-foreground leading-relaxed mb-7">
                        The file is an HTML page — open it in{" "}
                        <span className="text-foreground">Chrome</span>, then press{" "}
                        <span className="text-foreground font-mono">Cmd + P</span> and save as
                        PDF. All glyphs and formatting are print-ready.
                      </p>

                      <button
                        onClick={triggerDownload}
                        className="w-full flex items-center justify-center gap-2 bg-foreground text-background font-mono text-[11px] tracking-[0.18em] uppercase px-6 py-3.5 hover:bg-foreground/85 transition-colors mb-3"
                      >
                        <Download size={13} />
                        Download Cheat Sheet
                      </button>

                      <p className="font-mono text-[9px] tracking-[0.12em] uppercase text-muted-foreground/50 text-center">
                        Sent to {email}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default EmailGateModal;
