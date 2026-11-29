import { useState, FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Loader2 } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import LogoMark from "@/components/LogoMark";

export default function SignupPage() {
  const { signUp } = useAuth();
  const navigate   = useNavigate();

  const [fullName, setFullName]   = useState("");
  const [email, setEmail]         = useState("");
  const [password, setPassword]   = useState("");
  const [confirm, setConfirm]     = useState("");
  const [error, setError]         = useState("");
  const [loading, setLoading]     = useState(false);
  const [done, setDone]           = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  const handleGoogleSignIn = async () => {
    setGoogleLoading(true);
    setError("");
    await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${window.location.origin}/dashboard` },
    });
    setGoogleLoading(false);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    if (password !== confirm) { setError("Passwords do not match."); return; }
    if (password.length < 6)  { setError("Password must be at least 6 characters."); return; }
    setLoading(true);
    const { error } = await signUp(email, password, fullName);
    setLoading(false);
    if (error) { setError(error); return; }
    setDone(true);
  };

  const inputClass =
    "w-full bg-secondary/40 border border-border px-4 py-3 font-mono text-sm text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:border-foreground/60 focus:bg-secondary/60 transition-colors";

  if (done) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center px-6">
        <motion.div
          className="w-full max-w-sm text-center space-y-6"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <Link to="/" className="flex items-center justify-center gap-2.5 text-foreground mb-4">
            <LogoMark size={20} className="opacity-75" />
            <span className="font-display text-2xl tracking-wide">Astraeon</span>
          </Link>
          <div className="border border-border glass-card p-8 space-y-4">
            <p className="text-3xl">✦</p>
            <h2 className="font-tech text-2xl font-light text-foreground">Check your email</h2>
            <p className="font-body text-sm text-muted-foreground leading-relaxed">
              We sent a confirmation link to <span className="text-foreground">{email}</span>.
              Click it to activate your account, then come back to sign in.
            </p>
            <Link
              to="/login"
              className="inline-block mt-2 font-mono text-[11px] tracking-[0.2em] uppercase text-foreground underline underline-offset-4"
            >
              Back to Sign In
            </Link>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-6">
      <motion.div
        className="w-full max-w-sm"
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <Link to="/" className="flex items-center justify-center gap-2.5 text-foreground mb-10">
          <LogoMark size={20} className="opacity-75" />
          <span className="font-display text-2xl tracking-wide">Astraeon</span>
        </Link>

        <div className="border border-border glass-card p-8 space-y-6">
          <div>
            <p className="font-mono text-[10px] tracking-[0.28em] uppercase text-muted-foreground mb-1">
              Join Astraeon
            </p>
            <h1 className="font-tech text-3xl font-light text-foreground tracking-tight">
              Create Account
            </h1>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="font-mono text-[10px] tracking-[0.22em] uppercase text-muted-foreground/80 mb-2 block">
                Full Name
              </label>
              <input
                type="text"
                required
                placeholder="Your name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className={inputClass}
              />
            </div>

            <div>
              <label className="font-mono text-[10px] tracking-[0.22em] uppercase text-muted-foreground/80 mb-2 block">
                Email
              </label>
              <input
                type="email"
                required
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={inputClass}
              />
            </div>

            <div>
              <label className="font-mono text-[10px] tracking-[0.22em] uppercase text-muted-foreground/80 mb-2 block">
                Password
              </label>
              <input
                type="password"
                required
                placeholder="Min. 6 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={inputClass}
              />
            </div>

            <div>
              <label className="font-mono text-[10px] tracking-[0.22em] uppercase text-muted-foreground/80 mb-2 block">
                Confirm Password
              </label>
              <input
                type="password"
                required
                placeholder="••••••••"
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                className={inputClass}
              />
            </div>

            {error && (
              <p className="font-mono text-[10px] text-destructive">{error}</p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 bg-foreground text-background font-mono text-[11px] tracking-[0.25em] uppercase hover:bg-foreground/90 transition-colors disabled:opacity-40 flex items-center justify-center gap-2 mt-2"
            >
              {loading && <Loader2 size={13} className="animate-spin" />}
              {loading ? "Creating account…" : "Create Account ✦"}
            </button>
          </form>

          {/* Divider */}
          <div className="flex items-center gap-3">
            <div className="flex-1 h-px bg-border" />
            <span className="font-mono text-[10px] text-muted-foreground/60 tracking-[0.15em] uppercase">or</span>
            <div className="flex-1 h-px bg-border" />
          </div>

          {/* Google SSO */}
          <button
            type="button"
            onClick={handleGoogleSignIn}
            disabled={googleLoading}
            className="w-full py-3 border border-border font-mono text-[11px] tracking-[0.18em] uppercase text-muted-foreground hover:text-foreground hover:border-foreground/60 transition-colors disabled:opacity-40 flex items-center justify-center gap-3"
          >
            {googleLoading ? (
              <Loader2 size={13} className="animate-spin" />
            ) : (
              <svg width="14" height="14" viewBox="0 0 24 24" className="shrink-0">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"/>
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
              </svg>
            )}
            Continue with Google
          </button>

          <p className="font-mono text-[11px] text-muted-foreground text-center">
            Already have an account?{" "}
            <Link to="/login" className="text-foreground underline underline-offset-4">
              Sign in
            </Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
}
