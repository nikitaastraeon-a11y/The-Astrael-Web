import { Moon, Sun, Menu, X, User, LayoutDashboard, LogOut, ShieldCheck } from "lucide-react";
import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link, useLocation, useNavigate } from "react-router-dom";
import LogoMark from "./LogoMark";
import { useAuth } from "@/contexts/AuthContext";
import { scrollToHash } from "@/lib/smoothScroll";

const Navbar = () => {
  const [dark, setDark] = useState(() => {
    const saved = localStorage.getItem("theme");
    if (saved) return saved === "dark";
    return true;
  });
  const [menuOpen, setMenuOpen]     = useState(false);
  const [scrolled, setScrolled]     = useState(false);
  const [userMenuOpen, setUserMenu] = useState(false);
  const userMenuRef                 = useRef<HTMLDivElement>(null);
  const location                    = useLocation();
  const navigate                    = useNavigate();
  const { user, profile, isAdmin, signOut } = useAuth();

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
    localStorage.setItem("theme", dark ? "dark" : "light");
  }, [dark]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
        setUserMenu(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  // Public navbar links — only active public products
  const links = [
    { href: "/vedic-chart", label: "Kundli", isHash: false },
    { href: "/charts", label: "Navamsa", isHash: false },
    { href: "/membership", label: "Membership", isHash: false },
  ];

  const handleHashClick = (e: React.MouseEvent, href: string) => {
    e.preventDefault();
    const hash = href.replace("/#", "#");
    if (location.pathname !== "/") {
      navigate("/" + hash);
    } else {
      // Routed through Lenis (falls back to native scrollIntoView on its
      // own when reduced motion has disabled it) so the anchor jump doesn't
      // fight the smooth-scroll rAF loop.
      scrollToHash(hash);
    }
    setMenuOpen(false);
  };

  const handleSignOut = async () => {
    setUserMenu(false);
    await signOut();
    navigate("/");
  };

  const initials = profile?.full_name
    ? profile.full_name.split(" ").map((n) => n[0]).slice(0, 2).join("").toUpperCase()
    : profile?.email?.[0]?.toUpperCase() ?? "U";

  const linkClass =
    "font-mono text-[13px] text-muted-foreground hover:text-foreground transition-colors tracking-[0.1em] uppercase";

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-6 md:px-10 transition-all duration-500 ${
        scrolled
          ? "py-3.5 bg-background/92 backdrop-blur-xl border-b border-border/60"
          : "py-5 bg-transparent"
      }`}
    >
      <Link to="/" className="flex items-center gap-2.5 text-foreground">
        <LogoMark size={18} className="opacity-75" />
        <span className="font-display text-xl tracking-wide">Astraeon</span>
      </Link>

      <div className="flex items-center gap-7">
        {links.map((link) =>
          link.isHash ? (
            <a
              key={link.label}
              href={link.href}
              onClick={(e) => handleHashClick(e, link.href)}
              className={`hidden md:inline ${linkClass}`}
            >
              {link.label}
            </a>
          ) : (
            <Link
              key={link.label}
              to={link.href}
              className={`hidden md:inline ${linkClass} ${
                location.pathname === link.href ? "text-foreground" : ""
              }`}
            >
              {link.label}
            </Link>
          )
        )}

        <button
          onClick={() => setDark(!dark)}
          className="p-1.5 text-muted-foreground hover:text-foreground transition-colors"
          aria-label="Toggle theme"
        >
          {dark ? <Sun size={16} /> : <Moon size={16} />}
        </button>

        {/* Auth area: only shown if user is currently logged in */}
        {user && (
          <div className="relative hidden md:block" ref={userMenuRef}>
            <button
              onClick={() => setUserMenu((v) => !v)}
              className="w-8 h-8 rounded-full bg-foreground text-background flex items-center justify-center font-mono text-[11px] font-semibold hover:bg-foreground/80 transition-colors"
              aria-label="User menu"
            >
              {initials}
            </button>

            <AnimatePresence>
              {userMenuOpen && (
                <motion.div
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.15 }}
                  className="absolute right-0 top-full mt-2 w-52 border border-border bg-background shadow-xl z-50"
                >
                  <div className="px-4 py-3 border-b border-border/60">
                    <p className="font-mono text-[12px] text-foreground truncate">
                      {profile?.full_name || "Account"}
                    </p>
                    <p className="font-mono text-[10px] text-muted-foreground truncate mt-0.5">
                      {profile?.email}
                    </p>
                  </div>

                  <div className="py-1.5">
                    <Link
                      to="/dashboard"
                      onClick={() => setUserMenu(false)}
                      className="flex items-center gap-2.5 px-4 py-2 font-mono text-[12px] text-muted-foreground hover:text-foreground hover:bg-secondary/40 transition-colors"
                    >
                      <LayoutDashboard size={13} />
                      My Kundlis
                    </Link>

                    {isAdmin && (
                      <Link
                        to="/admin"
                        onClick={() => setUserMenu(false)}
                        className="flex items-center gap-2.5 px-4 py-2 font-mono text-[12px] text-muted-foreground hover:text-foreground hover:bg-secondary/40 transition-colors"
                      >
                        <ShieldCheck size={13} />
                        Admin Dashboard
                      </Link>
                    )}

                    <button
                      onClick={handleSignOut}
                      className="w-full flex items-center gap-2.5 px-4 py-2 font-mono text-[12px] text-muted-foreground hover:text-foreground hover:bg-secondary/40 transition-colors"
                    >
                      <LogOut size={13} />
                      Sign Out
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}

        <button
          onClick={() => setMenuOpen(!menuOpen)}
          className="md:hidden p-1.5 text-muted-foreground hover:text-foreground transition-colors"
          aria-label="Menu"
        >
          {menuOpen ? <X size={18} /> : <Menu size={18} />}
        </button>
      </div>

      {/* Mobile menu */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="absolute top-full left-0 right-0 bg-background border-b border-border py-5 px-6 flex flex-col gap-4 md:hidden"
          >
            {links.map((link) =>
              link.isHash ? (
                <a
                  key={link.label}
                  href={link.href}
                  onClick={(e) => handleHashClick(e, link.href)}
                  className={linkClass}
                >
                  {link.label}
                </a>
              ) : (
                <Link
                  key={link.label}
                  to={link.href}
                  onClick={() => setMenuOpen(false)}
                  className={linkClass}
                >
                  {link.label}
                </Link>
              )
            )}

            {user && (
              <div className="border-t border-border/50 pt-4 flex flex-col gap-3">
                <Link to="/dashboard" onClick={() => setMenuOpen(false)} className={linkClass}>
                  My Kundlis
                </Link>
                {isAdmin && (
                  <Link to="/admin" onClick={() => setMenuOpen(false)} className={linkClass}>
                    Admin
                  </Link>
                )}
                <button onClick={handleSignOut} className={`text-left ${linkClass}`}>
                  Sign Out
                </button>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

export default Navbar;
