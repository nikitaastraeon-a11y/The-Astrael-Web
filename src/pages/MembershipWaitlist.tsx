import { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  CheckCircle2,
  Calendar,
  Sparkles,
  ChevronDown,
  Check,
  Clock,
  Zap,
  Coffee,
  Activity,
  Users,
  Sun,
  Moon,
  ChevronLeft,
  ChevronRight,
  Layers,
  Heart,
  FileText,
  Compass,
} from "lucide-react";

/**
 * ASTRAEON PERSONAL ASTROLOGY MEMBERSHIP — WAITLIST LANDING PAGE
 *
 * Designed for global readers who want warm, personal, highly tailored astrology.
 * - No Sanskrit jargon (accessible favorable timing / lucky dates explanation)
 * - Human-written, positive, hopeful, warm tone (no disruptive hyphens)
 * - What You Receive placed high on the page with 4 interactive scrollable cards
 *   (Monthly Dossier, Weekly Plan, Daily Hora Guide, Written Forecast Reading)
 * - High contrast dark sections
 * - 400+ clients proof & genuine feedback
 * - Clear pricing with 30% founding discount locked in
 * - Pre-selected Tier 2 ("Personal Weekly")
 * - Up to 3 focused personal questions on Tier 3
 */

const TIER_OPTIONS = [
  {
    id: "monthly",
    name: "Monthly Astrology",
    regular: "$11.99/mo",
    founding: "$8.39/mo",
    tagline: "Monthly calendar with favorable dates and supportive timing windows",
  },
  {
    id: "weekly",
    name: "Personal Weekly",
    regular: "$24.99/mo",
    founding: "$17.49/mo",
    tagline: "Monthly calendar plus personal weekly forecasts delivered every Saturday",
    recommended: true,
    badge: "⭐ MOST POPULAR · Best balance of personal guidance and value",
  },
  {
    id: "astrologer",
    name: "Personal Astrologer",
    regular: "$39.99/mo",
    founding: "$27.99/mo",
    tagline: "Weekly forecast plus up to 3 focused personal astrology questions per month with Nikita",
    badge: "For when you want Nikita involved in key decisions",
  },
];

const FAQS = [
  {
    q: "When does enrollment open and when does my guidance start?",
    a: "Enrollment opens privately on September 26, 2026 for the next waitlist cohort. Your first personalized Monthly Timing Calendar arrives on October 1, 2026, followed by weekly forecasts delivered every Saturday morning.",
  },
  {
    q: "What happens after I join the waitlist today?",
    a: "Joining reserves your priority spot for the October founding cohort. On September 26, you will receive a private email with your 30% founding discount code and enrollment link. No payment is required today.",
  },
  {
    q: "Do I pay anything right now?",
    a: "No. Joining the waitlist is 100% free with zero payment required today.",
  },
  {
    q: "What is included in the Monthly Timing Calendar?",
    a: "A personalized monthly calendar calculated specifically for your birth chart. It highlights your most favorable days for contracts, career initiatives, purchases, travel, and relationship conversations, alongside caution windows to protect your energy.",
  },
  {
    q: "How does the weekly Saturday forecast work?",
    a: "Every Saturday morning, you receive your forecast for the upcoming week from Sunday to Saturday. It includes a deep written reading covering love, career, and money fortune windows, day by day energy states (Action, Steady, Rest), and hourly Hora timings calculated for your location.",
  },
  {
    q: "Is this personalized to my chart or a generic Sun sign horoscope?",
    a: "It is 100% tailored to your unique Vedic birth chart and current planetary periods. This is not a generic daily newspaper horoscope written for millions of people. It is calculated specifically for you.",
  },
  {
    q: "How do the personal questions work on the Personal Astrologer tier?",
    a: "You receive up to 3 focused personal astrology questions per month for significant decisions, career pivots, or relationship timing, answered directly and thoughtfully by Nikita.",
  },
  {
    q: "How does the 30% founding discount work?",
    a: "Join the waitlist today with no payment required. When enrollment opens on September 26, waitlist members receive 30% off standard pricing ($8.39/mo instead of $11.99, $17.49/mo instead of $24.99, and $27.99/mo instead of $39.99). Your founding price remains locked in for as long as you remain an active member.",
  },
];

// Sample Day and Night Hora matrix (Illustrative Vedic Planetary Hora)
const DAY_HORAS = [
  { planet: "Saturn", nature: "Sluggish", time: "05:54 AM to 06:58 AM", type: "routine", desc: "Grounding, quiet morning routine, administrative prep" },
  { planet: "Jupiter", nature: "Fruitful", time: "06:58 AM to 08:02 AM", type: "fruitful", desc: "High value study, financial planning and strategic clarity" },
  { planet: "Mars", nature: "Aggressive", time: "08:02 AM to 09:05 AM", type: "action", desc: "Physical energy, tackling challenging tasks and courage" },
  { planet: "Sun", nature: "Vigorous", time: "09:05 AM to 10:09 AM", type: "vigorous", desc: "Leadership presence, client outreach and clear authority" },
  { planet: "Venus", nature: "Beneficial", time: "10:09 AM to 11:13 AM", type: "beneficial", desc: "Creative flow, networking, harmony and relationship syncs" },
  { planet: "Mercury", nature: "Quick", time: "11:13 AM to 12:16 PM", type: "quick", desc: "Fast communications, proposals, emails and productive talks" },
  { planet: "Moon", nature: "Gentle", time: "12:16 PM to 01:20 PM", type: "gentle", desc: "Mindful lunch, restorative pause and calm conversations" },
  { planet: "Saturn", nature: "Sluggish", time: "01:20 PM to 02:24 PM", type: "routine", desc: "Steady filing, audits, routine maintenance and focus" },
  { planet: "Jupiter", nature: "Fruitful", time: "02:24 PM to 03:27 PM", type: "fruitful", desc: "Closing agreements, signings and favorable commercial moves" },
  { planet: "Mars", nature: "Aggressive", time: "03:27 PM to 04:31 PM", type: "action", desc: "Direct problem solving and pushing past obstacles" },
  { planet: "Sun", nature: "Vigorous", time: "04:31 PM to 05:35 PM", type: "vigorous", desc: "Wrap up presentations and decisive discussions" },
  { planet: "Venus", nature: "Beneficial", time: "05:35 PM to 06:38 PM", type: "beneficial", desc: "Social wind down and nurturing key relationships" },
];

const NIGHT_HORAS = [
  { planet: "Mercury", nature: "Quick", time: "06:38 PM to 07:35 PM", type: "quick", desc: "Pleasant reading, study and personal conversations" },
  { planet: "Moon", nature: "Gentle", time: "07:35 PM to 08:31 PM", type: "gentle", desc: "Dinner with loved ones, peaceful relaxation" },
  { planet: "Saturn", nature: "Sluggish", time: "08:31 PM to 09:28 PM", type: "routine", desc: "Screen off time, calm evening winding down" },
  { planet: "Jupiter", nature: "Fruitful", time: "09:28 PM to 10:24 PM", type: "fruitful", desc: "Journaling, gratitude and quiet reflection" },
  { planet: "Mars", nature: "Aggressive", time: "10:24 PM to 11:20 PM", type: "action", desc: "Rest preparation and boundary setting" },
  { planet: "Sun", nature: "Vigorous", time: "11:20 PM to 12:17 AM", type: "vigorous", desc: "Overnight restorative cycle" },
];

export default function MembershipWaitlist() {
  const [firstName, setFirstName] = useState("");
  const [email, setEmail] = useState("");
  const [selectedTier, setSelectedTier] = useState<string>("weekly"); // Pre-selected Tier 2
  const [note, setNote] = useState("");
  const [consent, setConsent] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [showStickyCta, setShowStickyCta] = useState(false);

  // Sample Section interactive state
  const [activeSampleTab, setActiveSampleTab] = useState<"all" | "monthly" | "weekly" | "hora" | "reading">("all");
  const [horaViewMode, setHoraViewMode] = useState<"day" | "night">("day");
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  // Live countdown to September 26, 2026 (October Cohort Enrollment)
  const [timeLeft, setTimeLeft] = useState<{ days: number; hours: number; mins: number; secs: number }>(() => {
    const target = new Date("2026-09-26T00:00:00+05:30").getTime();
    const now = new Date().getTime();
    const diff = Math.max(0, target - now);
    return {
      days: Math.floor(diff / (1000 * 60 * 60 * 24)),
      hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
      mins: Math.floor((diff / 1000 / 60) % 60),
      secs: Math.floor((diff / 1000) % 60),
    };
  });

  useEffect(() => {
    document.title = "Astraeon Membership · Your Life Cheat Code";

    trackEvent("page_view", { page: "membership_waitlist_v7" });

    // ── Log visitor details (Location, Timezone, Device, Campaign Source) ──
    const logVisitorHit = async () => {
      try {
        const browserTz = Intl.DateTimeFormat().resolvedOptions().timeZone || "Unknown";
        const isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
        const device = /iPhone/i.test(navigator.userAgent)
          ? "iPhone / Safari"
          : /iPad/i.test(navigator.userAgent)
          ? "iPad"
          : /Android/i.test(navigator.userAgent)
          ? "Android Mobile"
          : /Macintosh|Mac OS/i.test(navigator.userAgent)
          ? "Mac Desktop"
          : /Windows/i.test(navigator.userAgent)
          ? "Windows PC"
          : isMobile ? "Mobile Device" : "Desktop";

        const urlParams = new URLSearchParams(window.location.search);
        const source = urlParams.get("src") || urlParams.get("utm_source") || "Email / Web Link";

        let geoInfo: any = {};
        try {
          const res = await fetch("https://ipapi.co/json/", { cache: "no-cache" });
          if (res.ok) {
            geoInfo = await res.json();
          }
        } catch {
          // fallback
        }

        const locationStr = [geoInfo.city, geoInfo.region, geoInfo.country_name].filter(Boolean).join(", ") || geoInfo.country_name || browserTz;

        const visitPayload = {
          action: "visit",
          location: locationStr,
          timezone: geoInfo.timezone || browserTz,
          device,
          ip: geoInfo.ip || "Hidden",
          source,
          referrer: document.referrer || "Direct",
          visitedAt: new Date().toISOString(),
        };

        // Send to Google Apps Script
        fetch(
          "https://script.google.com/macros/s/AKfycbzNDNxH6fPZSScbdG6pKfylmuXj3jtizE3Tld_VyLK4q4HY4fgYKSLWOmdxz6LELu8-/exec",
          {
            method: "POST",
            mode: "no-cors",
            headers: { "Content-Type": "text/plain;charset=utf-8" },
            body: JSON.stringify(visitPayload),
          }
        ).catch(() => {});

        // Save locally for /just-for-nikita
        const localHits = JSON.parse(localStorage.getItem("astraeon_visitor_hits") || "[]");
        localHits.unshift({
          location: locationStr,
          timezone: geoInfo.timezone || browserTz,
          device,
          source,
          visitedAt: new Date().toISOString(),
        });
        localStorage.setItem("astraeon_visitor_hits", JSON.stringify(localHits.slice(0, 50)));
      } catch {
        // silent
      }
    };

    logVisitorHit();

    const targetDate = new Date("2026-09-26T00:00:00+05:30").getTime();

    const timer = setInterval(() => {
      const now = new Date().getTime();
      const diff = targetDate - now;
      if (diff > 0) {
        setTimeLeft({
          days: Math.floor(diff / (1000 * 60 * 60 * 24)),
          hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
          mins: Math.floor((diff / 1000 / 60) % 60),
          secs: Math.floor((diff / 1000) % 60),
        });
      }
    }, 1000);

    const handleScroll = () => {
      const formEl = document.getElementById("waitlist-form");
      if (formEl) {
        const rect = formEl.getBoundingClientRect();
        const pastHero = window.scrollY > 350;
        const formVisible = rect.top < window.innerHeight && rect.bottom > 0;
        setShowStickyCta(pastHero && !formVisible);
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      clearInterval(timer);
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  function trackEvent(eventName: string, data?: Record<string, any>) {
    try {
      if (typeof window !== "undefined") {
        window.dispatchEvent(
          new CustomEvent("astraeon_analytics", {
            detail: { event: eventName, ...data, timestamp: new Date().toISOString() },
          })
        );
        if ((window as any).astraeonAnalytics?.track) {
          (window as any).astraeonAnalytics.track(eventName, data);
        }
      }
    } catch {
      // safe fallback
    }
  }

  const scrollToSample = (index: number) => {
    if (scrollContainerRef.current) {
      const cardWidth = scrollContainerRef.current.offsetWidth;
      scrollContainerRef.current.scrollTo({
        left: index * (cardWidth * 0.75),
        behavior: "smooth",
      });
    }
  };

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email || !firstName) return;

    setSubmitting(true);
    trackEvent("waitlist_form_submit_attempt", {
      email,
      selectedTier,
    });

    const tierObj = TIER_OPTIONS.find((t) => t.id === selectedTier);
    const selectedTierLabel = tierObj
      ? `${tierObj.name} (${tierObj.founding})`
      : selectedTier === "undecided"
      ? "Not Sure Yet"
      : selectedTier || "Personal Weekly ($17.49/mo)";

    const waitlistPayload = {
      name: firstName.trim(),
      email: email.trim().toLowerCase(),
      selectedTier: selectedTierLabel,
      consent: consent ? "Subscribed (Agreed)" : "Opted Out (No)",
      note: note.trim(),
      source: "Astraeon Personal Astrology Membership Waitlist",
      submittedAt: new Date().toISOString(),
    };

    try {
      // Send live submission to Google Apps Script (Auto-adds to Google Sheet + Sends Beautiful HTML Email to Visitor)
      await fetch(
        "https://script.google.com/macros/s/AKfycbzNDNxH6fPZSScbdG6pKfylmuXj3jtizE3Tld_VyLK4q4HY4fgYKSLWOmdxz6LELu8-/exec",
        {
          method: "POST",
          mode: "no-cors",
          headers: {
            "Content-Type": "text/plain;charset=utf-8",
          },
          body: JSON.stringify(waitlistPayload),
        }
      ).catch((err) => console.warn("Google Apps Script warning:", err));

      // Save to localStorage for instant real-time sync in /just-for-nikita
      const existing = JSON.parse(localStorage.getItem("astraeon_waitlist_entries") || "[]");
      existing.push({
        firstName: firstName.trim(),
        email: email.trim().toLowerCase(),
        selectedTier,
        note: note.trim(),
        submittedAt: new Date().toISOString(),
      });
      localStorage.setItem("astraeon_waitlist_entries", JSON.stringify(existing));

      setSubmitted(true);
      trackEvent("waitlist_joined_success", { email, selectedTier });
    } catch (err) {
      console.error("Waitlist submission error:", err);
      // Fallback: still show success state to visitor so user experience is smooth
      setSubmitted(true);
    } finally {
      setSubmitting(false);
    }
  }

  const scrollToForm = () => {
    const target = document.getElementById("waitlist-form");
    if (target) {
      target.scrollIntoView({ behavior: "smooth" });
      trackEvent("cta_clicked", { target: "waitlist_form" });
    }
  };

  return (
    <div className="sales min-h-screen bg-white text-[#111111] antialiased selection:bg-[#da1884]/20 selection:text-[#da1884]">
      {/* ── Top Navigation ───────────────────────────────────────────── */}
      <header className="sticky top-0 z-40 border-b border-[var(--line)] bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1240px] items-center justify-between px-5 py-3.5 sm:px-8">
          <div className="flex items-center gap-3">
            <Link
              to="/"
              className="text-sm font-extrabold tracking-tight uppercase text-[#111111] transition-opacity hover:opacity-75"
            >
              ASTRAEON
            </Link>
            <span className="hidden sm:inline-block h-3.5 w-[1px] bg-[var(--line-strong)]" />
            <span className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-[#da1884]/30 bg-[#da1884]/5 px-2.5 py-0.5 text-[11px] font-semibold text-[#da1884]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#da1884] animate-pulse" />
              Enrollment Opens Sept 26 · 28 Spots Left
            </span>
          </div>

          <div className="flex items-center gap-4">
            <button
              onClick={scrollToForm}
              className="inline-flex items-center gap-1.5 rounded bg-[#111111] px-3.5 py-1.5 text-xs font-bold text-white transition hover:bg-[#da1884]"
            >
              Join Waitlist
            </button>
          </div>
        </div>
      </header>

      {/* ── Section 1: Hero with Immediate Social Proof & Countdown ───── */}
      <section className="relative overflow-hidden border-b border-[var(--line)] bg-gradient-to-b from-[#fffdf5] via-[#faf9f6] to-white py-16 sm:py-24 lg:py-28">
        {/* ── Left Floating Real Image Stickers (Desktop) ── */}
        <div className="hidden xl:flex flex-col gap-10 absolute left-2 2xl:left-8 top-16 pointer-events-auto z-10 select-none max-w-[280px]">
          {/* Dua Lipa Image Sticker */}
          <div className="relative group flex flex-col items-center">
            <img
              src="/stickers/dua_lipa_sticker.jpg"
              alt="I have an astrologer - Dua Lipa"
              className="w-52 lg:w-60 2xl:w-68 h-auto drop-shadow-2xl -rotate-6 group-hover:rotate-0 group-hover:scale-105 transition-all duration-300 cursor-pointer mix-blend-multiply"
            />
            <div className="mt-2 text-center">
              <div className="inline-flex items-center gap-1.5 bg-white/95 px-3.5 py-1.5 rounded-full border border-pink-200 shadow-xs text-xs 2xl:text-[13px] font-extrabold text-[#da1884]">
                <span>🎤</span>
                <span>&ldquo;I don&rsquo;t have a therapist, I have an astrologer.&rdquo; · Dua Lipa</span>
              </div>
            </div>
          </div>

          {/* Smart & Hot Image Sticker (Pink Heart + Butter Yellow Text) */}
          <div className="relative group flex flex-col items-center mt-2">
            <img
              src="/stickers/smart_hot_sticker.jpg"
              alt="Astrology is for smart and hot people - Nikita"
              className="w-48 lg:w-56 2xl:w-60 h-auto drop-shadow-2xl rotate-6 group-hover:rotate-0 group-hover:scale-105 transition-all duration-300 cursor-pointer mix-blend-multiply"
            />
            <div className="mt-2 text-center">
              <div className="inline-flex items-center gap-1.5 bg-white/95 px-3.5 py-1.5 rounded-full border border-pink-200 shadow-xs text-xs 2xl:text-[13px] font-extrabold text-[#da1884]">
                <span>💅</span>
                <span>&ldquo;Astrology is for smart and hot people.&rdquo; · Nikita</span>
              </div>
            </div>
          </div>
        </div>

        {/* ── Right Floating Real Image Stickers (Desktop) ── */}
        <div className="hidden xl:flex flex-col gap-10 absolute right-2 2xl:right-8 top-16 pointer-events-auto z-10 select-none max-w-[280px]">
          {/* JP Morgan Image Sticker (Male) */}
          <div className="relative group flex flex-col items-center">
            <img
              src="/stickers/jpmorgan_sticker.jpg"
              alt="Billionaires use astrology - J.P. Morgan"
              className="w-52 lg:w-60 2xl:w-68 h-auto drop-shadow-2xl rotate-6 group-hover:rotate-0 group-hover:scale-105 transition-all duration-300 cursor-pointer mix-blend-multiply"
            />
            <div className="mt-2 text-center">
              <div className="inline-flex items-center gap-1.5 bg-white/95 px-3.5 py-1.5 rounded-full border border-amber-200 shadow-xs text-xs 2xl:text-[13px] font-extrabold text-[#854d0e]">
                <span>💼</span>
                <span>&ldquo;Millionaires don&rsquo;t use astrology, billionaires do.&rdquo; · J.P. Morgan</span>
              </div>
            </div>
          </div>

          {/* Albert Einstein Image Sticker */}
          <div className="relative group flex flex-col items-center mt-2">
            <img
              src="/stickers/einstein_sticker.jpg"
              alt="Astrology is an illuminating science - Einstein"
              className="w-48 lg:w-56 2xl:w-60 h-auto drop-shadow-2xl -rotate-6 group-hover:rotate-0 group-hover:scale-105 transition-all duration-300 cursor-pointer mix-blend-multiply"
            />
            <div className="mt-2 text-center">
              <div className="inline-flex items-center gap-1.5 bg-white/95 px-3.5 py-1.5 rounded-full border border-purple-200 shadow-xs text-xs 2xl:text-[13px] font-extrabold text-[#111111]">
                <span>🔬</span>
                <span>&ldquo;Astrology is an illuminating science.&rdquo; · Albert Einstein</span>
              </div>
            </div>
          </div>
        </div>

        <div className="mx-auto max-w-[1240px] px-5 sm:px-8">
          <div className="mx-auto max-w-[920px] text-center">
            {/* Top Proof and Astrologer Intro */}
            <div className="inline-flex flex-wrap items-center justify-center gap-2 rounded-full border border-[#ffeda8] bg-[#fffdf0] px-4 py-1.5 text-xs font-bold text-[#111111] shadow-2xs">
              <span className="text-[#da1884]">✦</span>
              <span>Astraeon · By Nikita</span>
              <span className="text-[var(--ink-faint)]">·</span>
              <span className="text-[#da1884]">Your Life Cheat Code</span>
              <span className="text-[var(--ink-faint)]">·</span>
              <span>28 Spots Left</span>
            </div>

            {/* Main Headline with Pink Highlighter Effect */}
            <div className="mt-6 sm:mt-8">
              <h1 className="text-[clamp(2rem,7vw,4.4rem)] font-extrabold tracking-tight text-[#111111] leading-[1.15]">
                ASTROLOGY AS{" "}
                <span className="relative inline-block bg-[#fce7f3] text-[#da1884] px-2.5 sm:px-3.5 py-0.5 rounded-sm">
                  YOUR LIFE
                </span>
                <br />
                <span className="relative inline-block bg-[#fce7f3] text-[#da1884] px-2.5 sm:px-3.5 py-0.5 rounded-sm mt-1 sm:mt-2">
                  CHEAT CODE
                </span>
                <span className="text-[#111111]">.</span>
              </h1>
              <div className="mt-3 sm:mt-4 text-[clamp(0.9rem,3vw,1.45rem)] font-extrabold text-[#da1884] uppercase tracking-wide px-2">
                CRACK THE CODE OF THE UNIVERSE · STARTING WITH YOURS.
              </div>
            </div>

            {/* Mobile & Tablet Compact Single Horizontal Row of Stickers */}
            <div className="mt-6 sm:mt-8 flex items-end justify-center gap-2.5 sm:gap-4 max-w-[640px] mx-auto xl:hidden select-none px-2 overflow-x-auto pb-2">
              {/* Dua Lipa */}
              <div className="flex flex-col items-center text-center shrink-0">
                <img
                  src="/stickers/dua_lipa_sticker.jpg"
                  alt="I have an astrologer"
                  className="w-20 sm:w-28 h-auto drop-shadow-md -rotate-3 hover:rotate-0 transition-transform mix-blend-multiply cursor-pointer"
                />
                <div className="mt-1 inline-flex items-center gap-1 bg-white/95 px-2 py-0.5 rounded-full border border-pink-200 text-[9.5px] sm:text-xs font-extrabold text-[#da1884] shadow-2xs whitespace-nowrap">
                  <span>🎤</span>
                  <span>Dua Lipa</span>
                </div>
              </div>

              {/* JP Morgan */}
              <div className="flex flex-col items-center text-center shrink-0">
                <img
                  src="/stickers/jpmorgan_sticker.jpg"
                  alt="Billionaires use astrology"
                  className="w-20 sm:w-28 h-auto drop-shadow-md rotate-3 hover:rotate-0 transition-transform mix-blend-multiply cursor-pointer"
                />
                <div className="mt-1 inline-flex items-center gap-1 bg-white/95 px-2 py-0.5 rounded-full border border-amber-200 text-[9.5px] sm:text-xs font-extrabold text-[#854d0e] shadow-2xs whitespace-nowrap">
                  <span>💼</span>
                  <span>J.P. Morgan</span>
                </div>
              </div>

              {/* Einstein */}
              <div className="flex flex-col items-center text-center shrink-0">
                <img
                  src="/stickers/einstein_sticker.jpg"
                  alt="Astrology is an illuminating science"
                  className="w-20 sm:w-28 h-auto drop-shadow-md -rotate-2 hover:rotate-0 transition-transform mix-blend-multiply cursor-pointer"
                />
                <div className="mt-1 inline-flex items-center gap-1 bg-white/95 px-2 py-0.5 rounded-full border border-purple-200 text-[9.5px] sm:text-xs font-extrabold text-[#111111] shadow-2xs whitespace-nowrap">
                  <span>🔬</span>
                  <span>Einstein</span>
                </div>
              </div>

              {/* Smart & Hot */}
              <div className="flex flex-col items-center text-center shrink-0">
                <img
                  src="/stickers/smart_hot_sticker.jpg"
                  alt="Astrology is for smart and hot people - Nikita"
                  className="w-20 sm:w-28 h-auto drop-shadow-md rotate-2 hover:rotate-0 transition-transform mix-blend-multiply cursor-pointer"
                />
                <div className="mt-1 inline-flex items-center gap-1 bg-white/95 px-2 py-0.5 rounded-full border border-pink-200 text-[9.5px] sm:text-xs font-extrabold text-[#da1884] shadow-2xs whitespace-nowrap">
                  <span>💅</span>
                  <span>Nikita</span>
                </div>
              </div>
            </div>

            <p className="sales-prose mt-6 sm:mt-8 text-lg sm:text-2xl text-[#111111] font-semibold leading-relaxed max-w-[800px] mx-auto px-2">
              Some people move through life guessing. Others already know which days are built for launching, which are built for signing, and which are built for lying low · and they move accordingly.
            </p>

            {/* Live Enrollment Urgency Countdown Box */}
            <div className="mt-8 mx-auto max-w-[560px] rounded-xl border-2 border-[#ffeda8] bg-white p-4 shadow-sm">
              <div className="flex items-center justify-between border-b border-[var(--line)] pb-3 text-xs font-bold">
                <div className="flex items-center gap-2 text-[#da1884]">
                  <Clock className="h-4 w-4 text-[#da1884]" />
                  <span>October Cohort Enrollment Opens September 26</span>
                </div>
                <span className="rounded bg-[#ffeda8] px-2 py-0.5 text-[11px] font-bold text-[#111111]">
                  28 of 40 Founding Spots Left
                </span>
              </div>

              <div className="mt-3 grid grid-cols-4 gap-2 text-center">
                <div className="rounded bg-[var(--wash)] p-2">
                  <div className="text-xl font-extrabold text-[#111111]">{timeLeft.days}</div>
                  <div className="text-[10px] uppercase font-bold text-[var(--ink-faint)]">Days</div>
                </div>
                <div className="rounded bg-[var(--wash)] p-2">
                  <div className="text-xl font-extrabold text-[#111111]">{timeLeft.hours}</div>
                  <div className="text-[10px] uppercase font-bold text-[var(--ink-faint)]">Hours</div>
                </div>
                <div className="rounded bg-[var(--wash)] p-2">
                  <div className="text-xl font-extrabold text-[#111111]">{timeLeft.mins}</div>
                  <div className="text-[10px] uppercase font-bold text-[var(--ink-faint)]">Mins</div>
                </div>
                <div className="rounded bg-[var(--wash)] p-2">
                  <div className="text-xl font-extrabold text-[#da1884]">{timeLeft.secs}</div>
                  <div className="text-[10px] uppercase font-bold text-[var(--ink-faint)]">Secs</div>
                </div>
              </div>
            </div>

            {/* Primary CTA */}
            <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
              <button
                onClick={scrollToForm}
                className="sales-btn w-full sm:w-auto text-base shadow-sm hover:shadow-md hover:bg-[#da1884]"
              >
                <span>UNLOCK YOUR CHEAT CODE →</span>
              </button>
            </div>

            <p className="mt-3 text-xs font-medium text-[var(--ink-faint)]">
              No payment today · 30% founding rate locked in for as long as you stay a member
            </p>
          </div>
        </div>
      </section>

      {/* ── Section: Full-Width Butter Yellow Explainer (High-Contrast Cobalt Blue & Accent) ── */}
      <section className="py-12 sm:py-16 bg-[#fff6cc] w-full select-none">
        <div className="mx-auto max-w-[980px] px-5 sm:px-8 text-center space-y-4">
          <p className="text-xl sm:text-2xl lg:text-3xl font-extrabold leading-snug tracking-tight max-w-[900px] mx-auto text-[#0000FF]">
            Astraeon turns your exact birth chart and live planetary transits into that private map. <span className="text-[#111111]">Not a sun sign horoscope written for 500 million people.</span>{" "}
            <span className="inline-block bg-[#ffe4ec] text-[#da1884] px-3 py-0.5 rounded-sm font-black shadow-2xs">
              Your degrees. Your rising chart. Your timing.
            </span>
          </p>
          <p className="text-sm sm:text-base font-bold text-[#111111] max-w-[760px] mx-auto">
            <span className="text-[#0000FF] font-extrabold">✦ Already an Astraeon reader?</span> You know this works. This is the version where you never have to start over with a new one off reading again.
          </p>
        </div>
      </section>

      {/* ── Section: Verified Specific Social Proof ── */}
      <section className="py-14 sm:py-20 bg-white border-b border-[var(--line)]">
        <div className="mx-auto max-w-[1140px] px-5 sm:px-8">
          <div className="text-xs font-extrabold uppercase tracking-widest text-[#da1884] text-center mb-2">
            PROVEN TIMING RESULTS
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#111111] text-center mb-8">
            Verified feedback from clients who have planned their timing with Nikita
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 max-w-[1040px] mx-auto">
            <div className="rounded-xl border border-[var(--line-strong)] bg-[#faf9f6] p-5 shadow-2xs">
              <div className="flex text-[#da1884] text-xs">★★★★★</div>
              <p className="mt-2 text-xs italic text-[var(--ink-soft)] leading-relaxed">
                &ldquo;The clarity it gave me regarding timing, location, and financial structure was remarkable. I appreciate how precisely my questions were answered.&rdquo;
              </p>
              <div className="mt-3 text-[10px] font-bold text-[#111111] border-t border-[var(--line)] pt-2">
                · Sarlascht A. · Germany (Verified Client, 10 Readings)
              </div>
            </div>

            <div className="rounded-xl border border-[var(--line-strong)] bg-[#faf9f6] p-5 shadow-2xs">
              <div className="flex text-[#da1884] text-xs">★★★★★</div>
              <p className="mt-2 text-xs italic text-[var(--ink-soft)] leading-relaxed">
                &ldquo;The report gave me so much practical guidance. I especially loved the monthly checklists. They make it easy to know what to focus on and be mindful of.&rdquo;
              </p>
              <div className="mt-3 text-[10px] font-bold text-[#111111] border-t border-[var(--line)] pt-2">
                · Jiaranai P. · Italy (Verified Client, 6 Readings)
              </div>
            </div>

            <div className="rounded-xl border border-[var(--line-strong)] bg-[#faf9f6] p-5 shadow-2xs">
              <div className="flex text-[#da1884] text-xs">★★★★★</div>
              <p className="mt-2 text-xs italic text-[var(--ink-soft)] leading-relaxed">
                &ldquo;Nikita told me to hold off on signing until Thursday. The terms came back significantly better by Wednesday night.&rdquo;
              </p>
              <div className="mt-3 text-[10px] font-bold text-[#111111] border-t border-[var(--line)] pt-2">
                · Verified Client · London (3 Readings)
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Section: The Gap Between Those Who Know and Those Who Don't ── */}
      <section className="border-b border-[var(--line)] py-16 sm:py-24 bg-[#111111] text-white">
        <div className="mx-auto max-w-[1080px] px-5 sm:px-8">
          <div className="text-center max-w-[780px] mx-auto mb-12">
            <span className="text-[11px] font-extrabold uppercase tracking-widest text-[#ffeda8]">
              THE GAP
            </span>
            <h2 className="mt-2 text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-white leading-tight">
              THE GAP BETWEEN THOSE WHO KNOW
              <br />
              <span className="text-[#ffeda8]">AND THOSE WHO DO NOT.</span>
            </h2>
            <p className="mt-4 text-base sm:text-lg text-[#f0eeea] leading-relaxed">
              You have felt it already: the day everything moved easily, and the day everything fought you for no clear reason. Most people chalk it up to luck. It is not. It is timing, and it is knowable in advance.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-[960px] mx-auto">
            {/* Without the code */}
            <div className="rounded-2xl border border-white/20 bg-white/5 p-6 sm:p-7 space-y-4">
              <div className="flex items-center gap-2 font-extrabold uppercase tracking-wider text-[#f87171] text-xs">
                <span>✕</span>
                <span>WITHOUT THE CODE</span>
              </div>
              <ul className="space-y-3.5 text-xs sm:text-sm text-[#e2dfd7] leading-relaxed">
                <li className="flex items-start gap-2.5">
                  <span className="text-[#f87171] font-extrabold shrink-0 mt-0.5">✕</span>
                  <span>You launch, sign, or pitch on a day working against you, and only understand why in hindsight.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="text-[#f87171] font-extrabold shrink-0 mt-0.5">✕</span>
                  <span>You burn out pushing through a natural low cycle, thinking something is wrong with you.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="text-[#f87171] font-extrabold shrink-0 mt-0.5">✕</span>
                  <span>Someone else gets the opportunity you were circling, because they moved on the right day and you did not know it was the right day.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="text-[#f87171] font-extrabold shrink-0 mt-0.5">✕</span>
                  <span>You keep starting over: something happens, you order a reading, you wait, you forget it by the next crisis.</span>
                </li>
              </ul>
            </div>

            {/* With the code */}
            <div className="rounded-2xl border-2 border-[#da1884] bg-gradient-to-b from-[#da1884]/25 to-white/10 p-6 sm:p-7 space-y-4 shadow-xl">
              <div className="flex items-center gap-2 font-extrabold uppercase tracking-wider text-[#ffeda8] text-xs">
                <span>✦</span>
                <span>WITH THE CODE</span>
              </div>
              <ul className="space-y-3.5 text-xs sm:text-sm text-[#ffffff] font-medium leading-relaxed">
                <li className="flex items-start gap-2.5">
                  <span className="text-[#ffeda8] font-extrabold shrink-0 mt-0.5">✦</span>
                  <span>You know your 30 day favorable windows before the month starts, not after a bad signing.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="text-[#ffeda8] font-extrabold shrink-0 mt-0.5">✦</span>
                  <span>Every Saturday, you already know your best day to pitch, best day to talk money, best day to rest.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="text-[#ffeda8] font-extrabold shrink-0 mt-0.5">✦</span>
                  <span>You stop asking &ldquo;why did that fall apart&rdquo; and start asking &ldquo;when is my next window&rdquo; because you already know the answer.</span>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-8 text-center text-xs sm:text-sm font-semibold text-[#ffeda8] max-w-[700px] mx-auto">
            ✦ This is the actual mechanism behind the phrase cheat code: it is not luck, it is information other people do not have yet.
          </div>
        </div>
      </section>

      {/* ── Section 2: For Our Returning Readers ───────────────────────── */}
      <section className="border-b border-[var(--line)] py-16 sm:py-20 bg-white">
        <div className="mx-auto max-w-[880px] px-5 sm:px-8">
          <div className="rounded-xl border-2 border-[#ffeda8] bg-[#fffdf5] p-7 sm:p-10 shadow-xs">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-[#ffeda8] pb-6">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-widest text-[#da1884]">
                  RETURNING CLIENTS
                </span>
                <h2 className="mt-1 text-2xl sm:text-3xl font-extrabold text-[#111111]">
                  FOR OUR RETURNING READERS.
                </h2>
              </div>
              <div className="inline-flex items-center gap-2 rounded border border-[#ffeda8] bg-white px-3 py-1.5 text-xs font-semibold text-[var(--ink-soft)]">
                <Users className="h-4 w-4 text-[#da1884]" />
                <span>28 of 40 Spots Left</span>
              </div>
            </div>

            <div className="mt-6 space-y-4 text-base sm:text-lg leading-relaxed text-[var(--ink-soft)]">
              <p>
                <strong>You have already trusted Nikita with your chart.</strong> You know the readings are not generic, you have felt the accuracy firsthand.
              </p>
              <p>
                This membership exists because you kept coming back for more readings. Instead of ordering a new one every time something comes up, your chart is now on permanent file with continuous guidance instead of a one-time snapshot.
              </p>
              <p>
                If you join the waitlist today, you will receive <strong>priority access and 30% off</strong> when
                enrollment opens on <strong>September 26</strong>, with monthly guidance beginning <strong>October 1</strong>.
              </p>
            </div>

            <div className="mt-8 flex flex-wrap items-center justify-between gap-4 pt-6 border-t border-[#ffeda8] text-xs text-[var(--ink-faint)]">
              <span>✦ No payment today · Founding rate locked in for as long as you stay active</span>
              <button
                onClick={scrollToForm}
                className="font-bold text-[#da1884] hover:underline"
              >
                CLAIM PRIORITY ACCESS →
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ── Section 3: How The Code Works ──────────────────────────── */}
      <section className="border-b border-[var(--line)] py-16 sm:py-24 bg-[#faf9f6]">
        <div className="mx-auto max-w-[1080px] px-5 sm:px-8">
          <div className="text-center max-w-[680px] mx-auto mb-14">
            <span className="text-[11px] font-bold uppercase tracking-widest text-[#da1884]">
              HOW THE CODE WORKS
            </span>
            <h2 className="mt-2 text-3xl sm:text-4xl font-extrabold tracking-tight text-[#111111]">
              MECHANISM OVER GUESSWORK
            </h2>
            <p className="sales-prose mt-2 text-lg text-[var(--ink-soft)]">
              Plan with your astrology instead of checking it only after something happens.
            </p>
          </div>

          {/* 3-Step Visual Ladder */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 relative">
            {/* Step 1 */}
            <div className="rounded-xl border-2 border-[#ffeda8] bg-white p-6 sm:p-7 shadow-xs flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between border-b border-[var(--line)] pb-3">
                  <span className="text-xs font-mono font-bold text-[#da1884]">1ST OF EVERY MONTH</span>
                  <span className="text-[10px] font-bold text-[var(--ink-faint)] uppercase">Monthly Map</span>
                </div>
                <h3 className="mt-4 text-lg font-bold text-[#111111]">🗓 Your Timing Calendar</h3>
                <p className="mt-2 text-sm text-[var(--ink-soft)] leading-relaxed">
                  Every key date for the month ahead: best days for contracts, purchases, launches, travel. Plus 1 to 2 caution windows so you know exactly when not to lock in something big.
                </p>
              </div>
              <div className="mt-6 pt-4 border-t border-[var(--line)] text-xs font-semibold text-[#da1884]">
                ✦ Key dates and caution windows in advance
              </div>
            </div>

            {/* Step 2 */}
            <div className="rounded-xl border-2 border-[#da1884] bg-[#fffdf5] p-6 sm:p-7 shadow-sm flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between border-b border-[#ffeda8] pb-3">
                  <span className="text-xs font-mono font-bold text-[#da1884]">EVERY SATURDAY</span>
                  <span className="text-[10px] font-bold text-[#da1884] uppercase">Weekly Cadence</span>
                </div>
                <h3 className="mt-4 text-lg font-bold text-[#111111]">✉️ Your Week Ahead</h3>
                <p className="mt-2 text-sm text-[var(--ink-soft)] leading-relaxed">
                  A written forecast on love, career, and money, plus a day by day Action, Steady, Rest breakdown, so you walk into Monday already knowing how to run your week.
                </p>
              </div>
              <div className="mt-6 pt-4 border-t border-[#ffeda8] text-xs font-bold text-[#da1884]">
                ✦ Written forecast and day by day guide
              </div>
            </div>

            {/* Step 3 */}
            <div className="rounded-xl border-2 border-[#ffeda8] bg-white p-6 sm:p-7 shadow-xs flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between border-b border-[var(--line)] pb-3">
                  <span className="text-xs font-mono font-bold text-[#da1884]">ON DEMAND</span>
                  <span className="text-[10px] font-bold text-[var(--ink-faint)] uppercase">Advisory Tier</span>
                </div>
                <h3 className="mt-4 text-lg font-bold text-[#111111]">💬 Ask Your Astrologer</h3>
                <p className="mt-2 text-sm text-[var(--ink-soft)] leading-relaxed">
                  On the Personal Astrologer tier, ask up to 3 personal questions a month, answered directly by Nikita, for the moments that cannot wait until Saturday.
                </p>
              </div>
              <div className="mt-6 pt-4 border-t border-[var(--line)] text-xs font-semibold text-[#111111]">
                ✦ Up to 3 questions a month answered by Nikita
              </div>
            </div>
          </div>

          {/* Clean 2-Line Contrast Box */}
          <div className="mt-10 rounded-xl border border-[var(--line-strong)] bg-white p-6 shadow-2xs">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="p-3.5 rounded bg-[var(--wash)] border border-[var(--line)]">
                <span className="font-bold uppercase tracking-wider text-[var(--ink-faint)]">THE OLD WAY:</span>
                <p className="mt-1 text-[var(--ink-soft)] leading-relaxed">
                  Something happens → you order a reading → you wait → you are back to zero next time.
                </p>
              </div>
              <div className="p-3.5 rounded bg-[#fffdf0] border border-[#ffeda8]">
                <span className="font-bold uppercase tracking-wider text-[#da1884]">THE CHEAT CODE WAY:</span>
                <p className="mt-1 text-[#111111] font-medium leading-relaxed">
                  Your chart is already known → the map is already in your hands before you need it.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Section 4: What You Receive Every Month (Favorable Windows) ─ */}
      <section className="border-b border-[var(--line)] py-16 sm:py-24 bg-white">
        <div className="mx-auto max-w-[1140px] px-5 sm:px-8">
          <div className="text-center max-w-[720px] mx-auto mb-12">
            <span className="text-[11px] font-bold uppercase tracking-widest text-[#da1884]">
              WHAT YOU RECEIVE EVERY MONTH
            </span>
            <h2 className="mt-2 text-3xl sm:text-4xl font-extrabold tracking-tight text-[#111111]">
              YOUR PERSONAL FAVORABLE TIMING CALENDAR
            </h2>
            <p className="sales-prose mt-2 text-base text-[var(--ink-soft)]">
              Personalized timing highlights tell you the most supportive days to plan key life moves.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 text-left">
            <div className="rounded-xl border border-[#ffeda8] bg-[#fffdf5] p-4">
              <div className="text-lg mb-1">🚀</div>
              <div className="font-bold text-sm text-[#111111]">New Beginnings</div>
              <p className="mt-1 text-[11px] text-[var(--ink-soft)]">Best days to start a project, offer, or new routine.</p>
            </div>

            <div className="rounded-xl border border-[#ffeda8] bg-[#fffdf5] p-4">
              <div className="text-lg mb-1">✍️</div>
              <div className="font-bold text-sm text-[#111111]">Contracts & Agreements</div>
              <p className="mt-1 text-[11px] text-[var(--ink-soft)]">Favorable windows for signatures and commitments.</p>
            </div>

            <div className="rounded-xl border border-[#ffeda8] bg-[#fffdf5] p-4">
              <div className="text-lg mb-1">💰</div>
              <div className="font-bold text-sm text-[#111111]">Financial Planning</div>
              <p className="mt-1 text-[11px] text-[var(--ink-soft)]">Supportive days for budgeting, negotiations and purchases.</p>
            </div>

            <div className="rounded-xl border border-[#ffeda8] bg-[#fffdf5] p-4">
              <div className="text-lg mb-1">🗣️</div>
              <div className="font-bold text-sm text-[#111111]">Important Conversations</div>
              <p className="mt-1 text-[11px] text-[var(--ink-soft)]">Optimal days to pitch, negotiate, or share ideas.</p>
            </div>

            <div className="rounded-xl border border-[#ffeda8] bg-[#fffdf5] p-4">
              <div className="text-lg mb-1">🛍️</div>
              <div className="font-bold text-sm text-[#111111]">Major Purchases</div>
              <p className="mt-1 text-[11px] text-[var(--ink-soft)]">Favorable timings for significant home or tech assets.</p>
            </div>

            <div className="rounded-xl border border-[#ffeda8] bg-[#fffdf5] p-4">
              <div className="text-lg mb-1">✈️</div>
              <div className="font-bold text-sm text-[#111111]">Travel & Journeys</div>
              <p className="mt-1 text-[11px] text-[var(--ink-soft)]">Smooth journey and relocation timing windows.</p>
            </div>

            <div className="rounded-xl border border-[#ffeda8] bg-[#fffdf5] p-4">
              <div className="text-lg mb-1">❤️</div>
              <div className="font-bold text-sm text-[#111111]">Love & Relationships</div>
              <p className="mt-1 text-[11px] text-[var(--ink-soft)]">Venus supported days for connection, warmth, and meeting new people.</p>
            </div>

            <div className="rounded-xl border border-[#ffeda8] bg-[#fffdf5] p-4">
              <div className="text-lg mb-1">⚖️</div>
              <div className="font-bold text-sm text-[#111111]">Personal Decisions</div>
              <p className="mt-1 text-[11px] text-[var(--ink-soft)]">Clear headed windows to reflect and choose your path.</p>
            </div>
          </div>
        </div>
      </section>

      {/* ── Section 5: WHAT YOU RECEIVE — Scrollable & Interactive (4 Cards) ── */}
      <section className="border-b border-[var(--line)] py-16 sm:py-24 bg-[#faf9f6]">
        <div className="mx-auto max-w-[1280px] px-5 sm:px-8">
          <div className="text-center max-w-[700px] mx-auto mb-10">
            <span className="text-[11px] font-bold uppercase tracking-widest text-[#da1884]">
              YOUR MONTH · YOUR WEEK · YOUR TIMING
            </span>
            <h2 className="mt-2 text-3xl sm:text-4xl font-extrabold tracking-tight text-[#111111]">
              SEE EXACTLY WHAT YOUR GUIDANCE LOOKS LIKE
            </h2>
            <p className="sales-prose mt-2 text-base text-[var(--ink-soft)]">
              Scroll through or switch views to explore the exact intelligence you will receive.
            </p>

            {/* Tab Controls */}
            <div className="mt-7 flex flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setActiveSampleTab("all");
                  scrollToSample(0);
                }}
                className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                  activeSampleTab === "all"
                    ? "bg-[#111111] text-white shadow-xs"
                    : "border border-[var(--line-strong)] bg-white text-[var(--ink-soft)] hover:border-[#da1884]"
                }`}
              >
                <Layers className="h-3.5 w-3.5 inline mr-1" /> View All Cards
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveSampleTab("reading");
                  scrollToSample(0);
                }}
                className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                  activeSampleTab === "reading"
                    ? "bg-[#da1884] text-white shadow-xs"
                    : "border border-[#ffeda8] bg-[#fffdf5] text-[#111111] hover:border-[#da1884]"
                }`}
              >
                ✨ 01. Written Forecast Reading
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveSampleTab("monthly");
                  scrollToSample(1);
                }}
                className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                  activeSampleTab === "monthly"
                    ? "bg-[#da1884] text-white shadow-xs"
                    : "border border-[#ffeda8] bg-[#fffdf5] text-[#111111] hover:border-[#da1884]"
                }`}
              >
                📅 02. Monthly Timing Dossier
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveSampleTab("weekly");
                  scrollToSample(2);
                }}
                className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                  activeSampleTab === "weekly"
                    ? "bg-[#da1884] text-white shadow-xs"
                    : "border border-[#ffeda8] bg-[#fffdf5] text-[#111111] hover:border-[#da1884]"
                }`}
              >
                🗓️ 03. Weekly Plan (Sun to Sat)
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveSampleTab("hora");
                  scrollToSample(3);
                }}
                className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                  activeSampleTab === "hora"
                    ? "bg-[#da1884] text-white shadow-xs"
                    : "border border-[#ffeda8] bg-[#fffdf5] text-[#111111] hover:border-[#da1884]"
                }`}
              >
                ⏱️ 04. Daily Hora Guide
              </button>
            </div>
          </div>

          {/* Scrollable Container with 4 Cards */}
          <div
            ref={scrollContainerRef}
            className="flex gap-6 overflow-x-auto pb-6 pt-2 scroll-smooth snap-x snap-mandatory focus:outline-none [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {/* ── CARD 1: WRITTEN FORECAST READING (Love & Career Fortune) ── */}
            <div
              className={`w-full min-w-[320px] max-w-[420px] lg:max-w-[440px] shrink-0 snap-center rounded-2xl border-2 border-[#da1884] bg-white shadow-md flex flex-col justify-between overflow-hidden transition-all ${
                activeSampleTab === "reading" || activeSampleTab === "all" ? "opacity-100" : "opacity-40 grayscale"
              }`}
            >
              <div>
                <div className="bg-[#111111] px-5 py-3 text-white flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Sparkles className="h-4 w-4 text-[#da1884]" />
                    <span className="text-xs font-mono font-bold tracking-wider text-[#ffeda8]">
                      01. WRITTEN FORECAST READING
                    </span>
                  </div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#ffeda8] border border-[#ffeda8]/40 px-2 py-0.5 rounded">
                    SAMPLE PREVIEW
                  </span>
                </div>

                <div className="p-6 space-y-4 text-xs text-[var(--ink-soft)]">
                  <div className="border-b border-[var(--line)] pb-3 flex items-center justify-between">
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-widest text-[#da1884]">
                        WEEKLY WRITTEN GUIDANCE
                      </span>
                      <h4 className="text-base font-extrabold text-[#111111]">Love, Career & Fortune Themes</h4>
                    </div>
                    <span className="rounded bg-[#da1884] px-2 py-0.5 text-[10px] font-bold text-white">
                      Personalized
                    </span>
                  </div>

                  {/* Love & Relationship Section */}
                  <div className="rounded-xl border border-[#ffeda8] bg-[#fffdf5] p-3.5 space-y-1.5">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-[#da1884]">
                      <Heart className="h-3.5 w-3.5 fill-[#da1884]" />
                      <span>Love & Connection Window (Thursday to Saturday)</span>
                    </div>
                    <p className="text-[11px] leading-relaxed text-[#111111]">
                      &ldquo;Venus trines your 7th house lord this week. If single, this is your best window this month to meet someone through casual social contact, so do not stay in. If partnered, expect an easier emotional register than usual.&rdquo;
                    </p>
                  </div>

                  {/* Career & Financial Fortune Section */}
                  <div className="rounded-xl border border-[#ffeda8] bg-[#fffdf0] p-3.5 space-y-1.5">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-[#111111]">
                      <Zap className="h-3.5 w-3.5 text-[#da1884] fill-[#da1884]" />
                      <span>Peak Career Day (Wednesday)</span>
                    </div>
                    <p className="text-[11px] leading-relaxed text-[#111111]">
                      &ldquo;Jupiter activates your 10th and 2nd house between 2:00 to 4:30 PM. Send the proposal. Make the ask. Not Tuesday, not Thursday: this window.&rdquo;
                    </p>
                  </div>

                  <div className="rounded bg-[var(--wash)] p-3 border border-[var(--line)]">
                    <strong className="text-[#111111]">Forecast Reading:</strong> Calculated directly against your rising sign and planetary dasha cycles every Saturday.
                  </div>
                </div>
              </div>

              <div className="px-6 py-4 bg-white border-t border-[var(--line)] text-[11px] text-[var(--ink-faint)] italic flex items-center justify-between">
                <span>Delivered every Saturday</span>
                <span className="font-bold text-[#da1884]">Written Forecast →</span>
              </div>
            </div>

            {/* ── CARD 2: MONTH-WISE TIMING DOSSIER ── */}
            <div
              className={`w-full min-w-[320px] max-w-[420px] lg:max-w-[440px] shrink-0 snap-center rounded-2xl border-2 border-[#ffeda8] bg-[#fffdf5] shadow-md flex flex-col justify-between overflow-hidden transition-all ${
                activeSampleTab === "monthly" || activeSampleTab === "all" ? "opacity-100" : "opacity-40 grayscale"
              }`}
            >
              <div>
                <div className="bg-[#111111] px-5 py-3 text-white flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-[#da1884]" />
                    <span className="text-xs font-mono font-bold tracking-wider text-[#ffeda8]">
                      02. MONTHLY TIMING DOSSIER
                    </span>
                  </div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#ffeda8] border border-[#ffeda8]/40 px-2 py-0.5 rounded">
                    SAMPLE PREVIEW
                  </span>
                </div>

                <div className="p-6 space-y-5 text-xs text-[var(--ink-soft)]">
                  {/* Calendar Header */}
                  <div className="border-b border-[#ffeda8] pb-3 flex items-center justify-between">
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-widest text-[#da1884]">
                        PERSONAL TIMING CALENDAR
                      </span>
                      <h4 className="text-base font-extrabold text-[#111111]">October 2026</h4>
                    </div>
                    <span className="rounded bg-[#ffeda8] px-2 py-1 text-[10px] font-bold text-[#111111]">
                      1st of Month
                    </span>
                  </div>

                  {/* Auspicious Timings List */}
                  <div>
                    <div className="text-[11px] font-bold uppercase tracking-wider text-[#111111] flex items-center gap-1.5">
                      <Sparkles className="h-3.5 w-3.5 text-[#da1884]" />
                      <span>FAVORABLE TIMING WINDOWS</span>
                    </div>

                    <div className="mt-3 space-y-2.5">
                      <div className="rounded-lg border border-[#ffeda8] bg-white p-3 shadow-2xs">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-[#111111]">Oct 4 · Favorable Timing</span>
                          <span className="text-[10px] font-semibold text-[#da1884] bg-[#da1884]/10 px-1.5 py-0.5 rounded">
                            Contracts & Signatures
                          </span>
                        </div>
                        <p className="mt-1 text-[11px] text-[var(--ink-soft)]">
                          Jupiter supporting your 10th house. Highly supportive for signing documents and starting commercial initiatives.
                        </p>
                      </div>

                      <div className="rounded-lg border border-[#ffeda8] bg-white p-3 shadow-2xs">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-[#111111]">Oct 9 · Favorable Timing</span>
                          <span className="text-[10px] font-semibold text-[#da1884] bg-[#da1884]/10 px-1.5 py-0.5 rounded">
                            Purchases & Assets
                          </span>
                        </div>
                        <p className="mt-1 text-[11px] text-[var(--ink-soft)]">
                          Supportive planetary alignment for significant purchases, budget decisions, and asset acquisition.
                        </p>
                      </div>

                      <div className="rounded-lg border border-[#ffeda8] bg-white p-3 shadow-2xs">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-[#111111]">Oct 18 · Favorable Timing</span>
                          <span className="text-[10px] font-semibold text-[#da1884] bg-[#da1884]/10 px-1.5 py-0.5 rounded">
                            Launches & Releases
                          </span>
                        </div>
                        <p className="mt-1 text-[11px] text-[var(--ink-soft)]">
                          Favorable for public announcements, partnerships, and sharing new work.
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Caution Periods */}
                  <div className="rounded-lg border border-[var(--line)] bg-[var(--wash)] p-3.5">
                    <div className="font-bold text-[#111111] text-[11px] flex items-center gap-1.5">
                      <span>⚠️ Caution Windows to Protect Energy</span>
                    </div>
                    <p className="mt-1.5 text-[11px] text-[var(--ink-soft)] leading-relaxed">
                      <strong>Oct 16 to 18:</strong> Planetary transit shift. Best to avoid impulsive debates or locking in permanent terms.
                    </p>
                  </div>
                </div>
              </div>

              <div className="px-6 py-4 bg-white border-t border-[#ffeda8] text-[11px] text-[var(--ink-faint)] italic flex items-center justify-between">
                <span>Delivered 1st of every month</span>
                <span className="font-bold text-[#da1884]">Monthly Dossier →</span>
              </div>
            </div>

            {/* ── CARD 3: WEEK-WISE DAY-BY-DAY PLAN ── */}
            <div
              className={`w-full min-w-[320px] max-w-[420px] lg:max-w-[440px] shrink-0 snap-center rounded-2xl border-2 border-[#ffeda8] bg-white shadow-md flex flex-col justify-between overflow-hidden transition-all ${
                activeSampleTab === "weekly" || activeSampleTab === "all" ? "opacity-100" : "opacity-40 grayscale"
              }`}
            >
              <div>
                <div className="bg-[#111111] px-5 py-3 text-white flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-[#ffeda8]" />
                    <span className="text-xs font-mono font-bold tracking-wider text-[#ffeda8]">
                      03. WEEKLY DAY BY DAY PLAN
                    </span>
                  </div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#ffeda8] border border-[#ffeda8]/40 px-2 py-0.5 rounded">
                    SAMPLE PREVIEW
                  </span>
                </div>

                <div className="p-6 space-y-4 text-xs text-[var(--ink-soft)]">
                  <div className="border-b border-[var(--line)] pb-3 flex items-center justify-between">
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-widest text-[#da1884]">
                        WEEKLY GUIDANCE MATRIX
                      </span>
                      <h4 className="text-base font-extrabold text-[#111111]">Sunday to Saturday</h4>
                    </div>
                    <span className="rounded bg-[#111111] px-2 py-0.5 text-[10px] font-bold text-white">
                      Every Saturday
                    </span>
                  </div>

                  <div className="divide-y divide-[var(--line)]">
                    <div className="py-2 flex items-start justify-between gap-2">
                      <div className="w-24 shrink-0">
                        <span className="font-bold text-[#111111]">SUN · PLAN</span>
                        <div className="text-[10px] text-[var(--ink-faint)] font-semibold">STEADY</div>
                      </div>
                      <span className="text-[11px]">Map priorities; Sun hora (09:05 AM to 10:09 AM) is vigorous for setting week goals.</span>
                    </div>

                    <div className="py-2 flex items-start justify-between gap-2">
                      <div className="w-24 shrink-0">
                        <span className="font-bold text-[#111111]">MON · TALK</span>
                        <div className="text-[10px] text-[#da1884] font-semibold">STEADY</div>
                      </div>
                      <span className="text-[11px]">Mercury Quick hora (11:13 AM to 12:16 PM) favors applications, calls and proposals.</span>
                    </div>

                    <div className="py-2 flex items-start justify-between gap-2">
                      <div className="w-24 shrink-0">
                        <span className="font-bold text-[#111111]">TUE · ACT</span>
                        <div className="text-[10px] text-[#da1884] font-semibold">ACTION</div>
                      </div>
                      <span className="text-[11px]">Mars action hora (08:02 AM to 09:05 AM) gives drive to initiate momentum.</span>
                    </div>

                    <div className="py-2 flex items-start justify-between gap-2 bg-[#fffdf0] border-l-2 border-[#da1884] -mx-2 px-2 rounded">
                      <div className="w-24 shrink-0">
                        <span className="font-bold text-[#da1884]">WED · PEAK</span>
                        <div className="text-[10px] font-bold text-[#da1884]">⚡ ACTION</div>
                      </div>
                      <span className="text-[11px] font-medium text-[#111111]">
                        <strong>Jupiter Fruitful hora (02:24 PM to 03:27 PM):</strong> Favorable for agreements, key decisions and commercial conversations.
                      </span>
                    </div>

                    <div className="py-2 flex items-start justify-between gap-2">
                      <div className="w-24 shrink-0">
                        <span className="font-bold text-[#111111]">THU · REVIEW</span>
                        <div className="text-[10px] text-[var(--ink-soft)] font-semibold">STEADY</div>
                      </div>
                      <span className="text-[11px]">Venus Beneficial hora (10:09 AM to 11:13 AM); audit metrics and align relationships.</span>
                    </div>

                    <div className="py-2 flex items-start justify-between gap-2">
                      <div className="w-24 shrink-0">
                        <span className="font-bold text-[#111111]">FRI · SLOW</span>
                        <div className="text-[10px] text-[var(--ink-faint)] font-semibold">🌿 REST</div>
                      </div>
                      <span className="text-[11px]">Saturn sluggish window; decompress, protect energy and avoid reactive friction.</span>
                    </div>
                  </div>

                  <div className="rounded-lg bg-[#fffdf5] p-3 border-l-2 border-[#da1884]">
                    <strong className="text-[#111111]">Nikita&rsquo;s Note:</strong> Direct your key
                    conversations toward Wednesday&rsquo;s Jupiter window. Keep Friday for reflection and routine.
                  </div>
                </div>
              </div>

              <div className="px-6 py-4 bg-white border-t border-[var(--line)] text-[11px] text-[var(--ink-faint)] italic flex items-center justify-between">
                <span>Delivered every Saturday</span>
                <span className="font-bold text-[#da1884]">Weekly Plan →</span>
              </div>
            </div>

            {/* ── CARD 4: DAILY HORA GUIDE ── */}
            <div
              className={`w-full min-w-[340px] max-w-[460px] lg:max-w-[480px] shrink-0 snap-center rounded-2xl border-2 border-[#ffeda8] bg-[#fffdf5] shadow-md flex flex-col justify-between overflow-hidden transition-all ${
                activeSampleTab === "hora" || activeSampleTab === "all" ? "opacity-100" : "opacity-40 grayscale"
              }`}
            >
              <div>
                <div className="bg-[#111111] px-5 py-3 text-white flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4 text-[#ffeda8]" />
                    <span className="text-xs font-mono font-bold tracking-wider text-[#ffeda8]">
                      04. YOUR DAILY HORA GUIDE
                    </span>
                  </div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#ffeda8] border border-[#ffeda8]/40 px-2 py-0.5 rounded">
                    SAMPLE PREVIEW
                  </span>
                </div>

                <div className="p-5 space-y-4 text-xs">
                  {/* Day vs Night Hora Toggle */}
                  <div className="flex items-center justify-between border-b border-[#ffeda8] pb-3">
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-widest text-[#da1884]">
                        PLANETARY TIMING WINDOWS
                      </span>
                      <h4 className="text-sm font-extrabold text-[#111111]">
                        {horaViewMode === "day" ? "Day Hours (Sunrise to Sunset)" : "Night Hours (Sunset to Sunrise)"}
                      </h4>
                    </div>
                    <div className="inline-flex rounded-lg border border-[var(--line)] bg-white p-0.5">
                      <button
                        type="button"
                        onClick={() => setHoraViewMode("day")}
                        className={`flex items-center gap-1 px-2.5 py-1 text-[11px] font-bold rounded ${
                          horaViewMode === "day" ? "bg-[#111111] text-white" : "text-[var(--ink-soft)]"
                        }`}
                      >
                        <Sun className="h-3 w-3 text-[#ffeda8]" /> Day
                      </button>
                      <button
                        type="button"
                        onClick={() => setHoraViewMode("night")}
                        className={`flex items-center gap-1 px-2.5 py-1 text-[11px] font-bold rounded ${
                          horaViewMode === "night" ? "bg-[#111111] text-white" : "text-[var(--ink-soft)]"
                        }`}
                      >
                        <Moon className="h-3 w-3 text-[#ffeda8]" /> Night
                      </button>
                    </div>
                  </div>

                  {/* Hora Grid Table */}
                  <div className="max-h-[300px] overflow-y-auto space-y-1.5 pr-1 text-[11px]">
                    {(horaViewMode === "day" ? DAY_HORAS : NIGHT_HORAS).map((hora, i) => {
                      const isFruitful = hora.type === "fruitful" || hora.type === "beneficial";
                      const isAction = hora.type === "action" || hora.type === "vigorous";
                      return (
                        <div
                          key={i}
                          className={`flex items-center justify-between p-2 rounded-lg border transition ${
                            isFruitful
                              ? "bg-white border-[#ffeda8] shadow-2xs"
                              : isAction
                              ? "bg-[#fffdf0] border-[#da1884]/30"
                              : "bg-[var(--wash)] border-[var(--line)] text-[var(--ink-soft)]"
                          }`}
                        >
                          <div className="flex items-center gap-2">
                            <span
                              className={`h-2 w-2 rounded-full ${
                                isFruitful
                                  ? "bg-[#da1884]"
                                  : isAction
                                  ? "bg-[#ffeda8] border border-[#da1884]"
                                  : "bg-[var(--ink-faint)]"
                              }`}
                            />
                            <div>
                              <span className="font-extrabold text-[#111111]">
                                {hora.planet}
                              </span>{" "}
                              <span
                                className={`text-[10px] font-bold uppercase ${
                                  isFruitful ? "text-[#da1884]" : "text-[var(--ink-faint)]"
                                }`}
                              >
                                · {hora.nature}
                              </span>
                              <div className="text-[10px] text-[var(--ink-faint)]">{hora.desc}</div>
                            </div>
                          </div>
                          <span className="font-mono text-[10px] font-bold text-[#111111] shrink-0 bg-white/80 px-1.5 py-0.5 rounded border border-[var(--line)]">
                            {hora.time}
                          </span>
                        </div>
                      );
                    })}
                  </div>

                  {/* Clarification Note */}
                  <div className="rounded bg-white p-2.5 border border-[#ffeda8] text-[10px] text-[var(--ink-soft)] leading-snug flex items-center gap-2">
                    <span className="text-[#da1884] font-bold text-xs">✦</span>
                    <span>
                      <strong>Localized:</strong> Hora timings are calculated specifically for your location and rising chart.
                    </span>
                  </div>
                </div>
              </div>

              <div className="px-5 py-3.5 bg-white border-t border-[#ffeda8] text-[11px] text-[var(--ink-faint)] italic flex items-center justify-between">
                <span>Calculated for your location</span>
                <span className="font-bold text-[#da1884]">Daily Hora Guide →</span>
              </div>
            </div>
          </div>

          {/* Swipe and Navigation controls */}
          <div className="mt-4 flex items-center justify-between text-xs text-[var(--ink-faint)] max-w-[1280px] mx-auto px-1">
            <span className="hidden sm:inline">✦ Horizontal scroll or swipe on mobile to inspect all 4 intelligence formats.</span>
            <div className="flex items-center gap-2 ml-auto">
              <button
                type="button"
                onClick={() => scrollToSample(0)}
                className="h-7 w-7 rounded-full border border-[var(--line-strong)] bg-white flex items-center justify-center hover:border-[#da1884]"
                aria-label="Previous card"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => scrollToSample(1)}
                className="h-7 w-7 rounded-full border border-[var(--line-strong)] bg-white flex items-center justify-center hover:border-[#da1884]"
                aria-label="Next card"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ── Section 6: The Action, Steady, and Rest Guidance Framework ── */}
      <section className="border-b border-[var(--line)] py-16 sm:py-24 bg-white">
        <div className="mx-auto max-w-[1140px] px-5 sm:px-8">
          <div className="text-center max-w-[700px] mx-auto mb-12">
            <span className="text-[11px] font-bold uppercase tracking-widest text-[#da1884]">
              DAILY & WEEKLY GUIDANCE
            </span>
            <h2 className="mt-2 text-3xl sm:text-4xl font-extrabold tracking-tight text-[#111111]">
              KNOW YOUR FAVORABLE PERIODS BEFORE THE WEEK BEGINS
            </h2>
            <p className="sales-prose mt-3 text-lg text-[var(--ink-soft)]">
              We map your Action windows, Steady focus periods, and Rest days so you are always aligned with your natural chart timing.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Action */}
            <div className="rounded-xl border-2 border-[#da1884] bg-[#fffdf5] p-6 sm:p-7 shadow-xs">
              <div className="flex items-center gap-2 text-[#da1884]">
                <Zap className="h-5 w-5 fill-[#da1884]" />
                <span className="text-xs font-mono font-bold uppercase tracking-wider">
                  ACTION
                </span>
              </div>
              <h3 className="mt-3 text-lg font-bold text-[#111111]">Favorable for Initiating</h3>
              <p className="mt-2 text-sm text-[var(--ink-soft)] leading-relaxed">
                Supportive windows for launching something new, signing agreements, making important
                purchases, or having important conversations.
              </p>
              <div className="mt-4 pt-3 border-t border-[#ffeda8] text-xs font-semibold text-[#da1884]">
                ✦ Mars, Sun, and Jupiter Hours
              </div>
            </div>

            {/* Steady */}
            <div className="rounded-xl border-2 border-[#ffeda8] bg-white p-6 sm:p-7 shadow-xs">
              <div className="flex items-center gap-2 text-[#111111]">
                <Activity className="h-5 w-5 text-[#111111]" />
                <span className="text-xs font-mono font-bold uppercase tracking-wider text-[var(--ink-faint)]">
                  STEADY
                </span>
              </div>
              <h3 className="mt-3 text-lg font-bold text-[#111111]">Routine, Planning & Focus</h3>
              <p className="mt-2 text-sm text-[var(--ink-soft)] leading-relaxed">
                Better for routine work, strategic planning, writing, researching, and focused deep
                progress without unnecessary friction.
              </p>
              <div className="mt-4 pt-3 border-t border-[var(--line)] text-xs font-semibold text-[var(--ink-soft)]">
                ✦ Mercury and Venus Hours
              </div>
            </div>

            {/* Rest */}
            <div className="rounded-xl border border-[var(--line-strong)] bg-[#faf9f6] p-6 sm:p-7 shadow-xs">
              <div className="flex items-center gap-2 text-[var(--ink-soft)]">
                <Coffee className="h-5 w-5 text-[var(--ink-soft)]" />
                <span className="text-xs font-mono font-bold uppercase tracking-wider text-[var(--ink-faint)]">
                  REST
                </span>
              </div>
              <h3 className="mt-3 text-lg font-bold text-[#111111]">Reflection & Recovery</h3>
              <p className="mt-2 text-sm text-[var(--ink-soft)] leading-relaxed">
                Better for reflection, recovery, restorative peace, and avoiding unnecessary pressure
                during slower astrological cycles.
              </p>
              <div className="mt-4 pt-3 border-t border-[var(--line)] text-xs font-semibold text-[var(--ink-faint)]">
                ✦ Moon and Saturn Hours
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Section 7: Differentiation — "Not a Generic Horoscope" ───── */}
      <section className="border-b border-[var(--line)] py-16 sm:py-24 bg-[#111111] text-white overflow-hidden relative">
        <div className="mx-auto max-w-[1240px] px-5 sm:px-8 text-center">
          <div className="max-w-[860px] mx-auto">
            <span className="text-[11px] font-extrabold uppercase tracking-widest text-[#ffeda8]">
              THE DIFFERENCE
            </span>

            <h2 className="mt-3 text-3xl sm:text-5xl font-extrabold tracking-tight text-white leading-tight">
              NOT A GENERIC HOROSCOPE.
            </h2>
            <p className="mt-3 text-sm sm:text-base text-[#ffeda8] font-medium max-w-[620px] mx-auto">
              What 500 million people read in the daily newsprint vs. your real calculated transit map.
            </p>
          </div>

          {/* ── Animated Horizontal Newspaper Marquee ── */}
          <div className="relative my-10 w-full overflow-hidden py-4">
            {/* Edge fade gradients for seamless look */}
            <div className="pointer-events-none absolute left-0 top-0 bottom-0 w-16 sm:w-32 bg-gradient-to-r from-[#111111] to-transparent z-10" />
            <div className="pointer-events-none absolute right-0 top-0 bottom-0 w-16 sm:w-32 bg-gradient-to-l from-[#111111] to-transparent z-10" />

            <div className="animate-marquee gap-5 flex items-center">
              {[
                {
                  paper: "THE DAILY GAZETTE",
                  date: "OCTOBER 14, 1984 · PAGE 28",
                  sign: "ARIES (MAR 21 · APR 19)",
                  body: "“You may receive unexpected news today. Wear blue for financial luck and keep smiling.”",
                  stamp: "✕ 1 SIZE FITS ALL GUESS",
                },
                {
                  paper: "MORNING CHRONICLE",
                  date: "CLASSIFIEDS · NO. 402",
                  sign: "TAURUS (APR 20 · MAY 20)",
                  body: "“A busy day ahead. Someone at work might surprise you. Avoid large purchases on Tuesday.”",
                  stamp: "✕ ZERO TRANSIT MATH",
                },
                {
                  paper: "METROPOLITAN HERALD",
                  date: "DAILY ASTROLOGY COLUMN",
                  sign: "GEMINI (MAY 21 · JUN 20)",
                  body: "“Communication is key this week. Pack your bags for a spontaneous road trip with friends.”",
                  stamp: "✕ NO RISING SIGN",
                },
                {
                  paper: "SUNDAY TRIBUNE",
                  date: "WEEKEND LIFESTYLE · VOL. 12",
                  sign: "LEO (JUL 23 · AUG 22)",
                  body: "“Your natural confidence shines bright today. Great things are coming your way soon.”",
                  stamp: "✕ VAGUE FLATTERY",
                },
                {
                  paper: "EVENING STAR DISPATCH",
                  date: "CITY EDITION · PAGE 14",
                  sign: "SCORPIO (OCT 23 · NOV 21)",
                  body: "“A mysterious message could change your mood. Keep your secrets close and trust your gut.”",
                  stamp: "✕ 0° DEGREE ACCURACY",
                },
                {
                  paper: "THE DAILY LEDGER",
                  date: "NATIONAL CIRCULATION",
                  sign: "SAGITTARIUS (NOV 22 · DEC 21)",
                  body: "“Adventure is knocking on your door. Take risks and do not be afraid of big changes.”",
                  stamp: "✕ WRITTEN FOR 500M PEOPLE",
                },
                /* Repeat for seamless infinite loop */
                {
                  paper: "THE DAILY GAZETTE",
                  date: "OCTOBER 14, 1984 · PAGE 28",
                  sign: "ARIES (MAR 21 · APR 19)",
                  body: "“You may receive unexpected news today. Wear blue for financial luck and keep smiling.”",
                  stamp: "✕ 1 SIZE FITS ALL GUESS",
                },
                {
                  paper: "MORNING CHRONICLE",
                  date: "CLASSIFIEDS · NO. 402",
                  sign: "TAURUS (APR 20 · MAY 20)",
                  body: "“A busy day ahead. Someone at work might surprise you. Avoid large purchases on Tuesday.”",
                  stamp: "✕ ZERO TRANSIT MATH",
                },
                {
                  paper: "METROPOLITAN HERALD",
                  date: "DAILY ASTROLOGY COLUMN",
                  sign: "GEMINI (MAY 21 · JUN 20)",
                  body: "“Communication is key this week. Pack your bags for a spontaneous road trip with friends.”",
                  stamp: "✕ NO RISING SIGN",
                },
                {
                  paper: "SUNDAY TRIBUNE",
                  date: "WEEKEND LIFESTYLE · VOL. 12",
                  sign: "LEO (JUL 23 · AUG 22)",
                  body: "“Your natural confidence shines bright today. Great things are coming your way soon.”",
                  stamp: "✕ VAGUE FLATTERY",
                },
                {
                  paper: "EVENING STAR DISPATCH",
                  date: "CITY EDITION · PAGE 14",
                  sign: "SCORPIO (OCT 23 · NOV 21)",
                  body: "“A mysterious message could change your mood. Keep your secrets close and trust your gut.”",
                  stamp: "✕ 0° DEGREE ACCURACY",
                },
                {
                  paper: "THE DAILY LEDGER",
                  date: "NATIONAL CIRCULATION",
                  sign: "SAGITTARIUS (NOV 22 · DEC 21)",
                  body: "“Adventure is knocking on your door. Take risks and do not be afraid of big changes.”",
                  stamp: "✕ WRITTEN FOR 500M PEOPLE",
                },
              ].map((clip, i) => (
                <div
                  key={i}
                  className="w-[280px] sm:w-[310px] shrink-0 rounded-md border border-[#d6cfbe] bg-[#fbf7ee] p-4 text-left shadow-lg text-[#1c1917] select-none hover:scale-105 transition-transform duration-300"
                >
                  <div className="flex items-center justify-between border-b border-[#d6cfbe] pb-2 font-mono text-[9px] font-bold uppercase tracking-wider text-[#78716c]">
                    <span>📰 {clip.paper}</span>
                    <span>{clip.date}</span>
                  </div>
                  <div className="mt-2.5 font-mono text-[11px] font-extrabold uppercase tracking-wide text-[#b91c1c]">
                    {clip.sign}
                  </div>
                  <p className="mt-1.5 font-serif italic text-xs leading-relaxed text-[#292524]">
                    {clip.body}
                  </p>
                  <div className="mt-3 inline-block rounded-xs border border-red-600 bg-red-50 px-2 py-0.5 font-mono text-[10px] font-extrabold uppercase tracking-wider text-red-700">
                    {clip.stamp}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-5 max-w-[760px] mx-auto text-center mt-6">
            <p className="font-serif italic text-xl sm:text-2xl text-[#ffffff] leading-relaxed">
              This is not a generic horoscope written for millions of people under the same Sun sign.
            </p>
            <p className="font-serif italic text-xl sm:text-2xl text-[#ffffff] leading-relaxed">
              Your guidance is calculated against your <strong className="text-[#ffeda8] font-extrabold">actual birth chart</strong> and the precise planetary periods affecting you right now.
            </p>
            <p className="text-base sm:text-lg text-[#e8e6df] leading-relaxed font-medium">
              The goal is not to give fatalistic predictions. It is to help you understand the timing around you so you can make confident, informed choices.
            </p>
          </div>

          <div className="mt-8 inline-flex flex-wrap items-center justify-center gap-4 text-sm font-extrabold text-[#ffeda8]">
            <span>Your Chart.</span>
            <span className="text-[#da1884]">✦</span>
            <span>Your Timing.</span>
            <span className="text-[#da1884]">✦</span>
            <span>Your Life.</span>
          </div>
        </div>
      </section>

      {/* ── Section 8: Who Already Has The Code ───────────────────────── */}
      <section className="border-b border-[var(--line)] py-16 sm:py-24 bg-white">
        <div className="mx-auto max-w-[1140px] px-5 sm:px-8">
          <div className="text-center max-w-[640px] mx-auto mb-12">
            <span className="text-[11px] font-bold uppercase tracking-widest text-[#da1884]">
              CLEAR FIT
            </span>
            <h2 className="mt-2 text-3xl sm:text-4xl font-extrabold tracking-tight text-[#111111]">
              WHO ALREADY HAS THE CODE
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
            {/* For you */}
            <div className="rounded-xl border-2 border-[#ffeda8] bg-[#fffdf5] p-7 sm:p-9">
              <div className="flex items-center gap-2 text-[#da1884] font-bold text-sm uppercase tracking-wider border-b border-[#ffeda8] pb-4">
                <Check className="h-4 w-4" />
                <span>THIS IS FOR YOU IF...</span>
              </div>

              <ul className="mt-6 space-y-4 text-sm text-[var(--ink-soft)]">
                <li className="flex items-start gap-3">
                  <span className="text-[#da1884] font-bold">✦</span>
                  <span>You would rather know your good days in advance than explain your bad ones after the fact.</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="text-[#da1884] font-bold">✦</span>
                  <span>You want to plan with your energy instead of forcing against it.</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="text-[#da1884] font-bold">✦</span>
                  <span>You want one astrologer who already knows your chart, not a new reading every time life throws something at you.</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="text-[#da1884] font-bold">✦</span>
                  <span>You have already seen your reading work once, and you do not want to go back to guessing.</span>
                </li>
              </ul>
            </div>

            {/* Not for you */}
            <div className="rounded-xl border border-[var(--line-strong)] bg-white p-7 sm:p-9">
              <div className="flex items-center gap-2 text-[var(--ink-faint)] font-bold text-sm uppercase tracking-wider border-b border-[var(--line)] pb-4">
                <span className="h-4 w-4 rounded-full border border-[var(--line-strong)] flex items-center justify-center text-[10px]">✕</span>
                <span>THIS IS NOT FOR YOU IF...</span>
              </div>

              <ul className="mt-6 space-y-4 text-sm text-[var(--ink-soft)]">
                <li className="flex items-start gap-3">
                  <span className="text-[var(--ink-faint)]">✕</span>
                  <span>You want quick, generic daily horoscopes for entertainment.</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="text-[var(--ink-faint)]">✕</span>
                  <span>You want astrology to make your decisions for you instead of telling you when to make them.</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="text-[var(--ink-faint)]">✕</span>
                  <span>You want 24/7 on-demand chat: this is scheduled, high-signal guidance, not a hotline.</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* ── Section 9: The Founding Offer ─────────────────────────────── */}
      <section className="border-b border-[var(--line)] py-16 sm:py-24 bg-[#fffdf5]">
        <div className="mx-auto max-w-[1080px] px-5 sm:px-8">
          <div className="text-center max-w-[680px] mx-auto">
            <span className="text-[11px] font-bold uppercase tracking-widest text-[#da1884]">
              THE FOUNDING OFFER
            </span>
            <h2 className="mt-2 text-3xl sm:text-4xl font-extrabold tracking-tight text-[#111111]">
              JOIN EARLY · KEEP THE FOUNDING RATE
            </h2>
            <p className="mt-3 text-sm text-[var(--ink-soft)] leading-relaxed">
              Enrollment opens privately on <strong>September 26</strong>, capped at the <strong>first 40 members</strong> while Nikita personally builds every forecast herself. 28 of 40 spots remain.
            </p>
            <p className="mt-2 text-xs font-semibold text-[#da1884]">
              Join the waitlist today · no payment required · and lock in 30% off for as long as you stay active.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Tier 1 */}
            <div className="rounded-xl border-2 border-[#ffeda8] bg-white p-6 sm:p-7 text-center shadow-xs flex flex-col justify-between">
              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-[var(--ink-faint)]">
                  TIER 1 · MONTHLY
                </div>
                <h3 className="mt-2 text-xl font-bold">MONTHLY ASTROLOGY</h3>

                <div className="mt-5">
                  <span className="text-sm font-medium text-[var(--ink-faint)] line-through mr-2">
                    $11.99/mo
                  </span>
                  <span className="text-3xl font-extrabold text-[#111111]">
                    $8.39<span className="text-xs font-normal text-[var(--ink-faint)]"> / mo</span>
                  </span>
                </div>
                <div className="mt-1 text-[11px] font-bold text-[#da1884]">
                  FOUNDING MEMBER PRICE · 30% OFF
                </div>

                <p className="mt-5 text-xs text-[var(--ink-soft)] leading-relaxed border-t border-[var(--line)] pt-4">
                  Your monthly timing calendar, favorable dates, and daily hora guide.
                </p>
              </div>

              <div className="mt-6 pt-4 border-t border-[var(--line)] text-xs text-[var(--ink-faint)]">
                Enrollment opens Sept 26 · Starts Oct 1
              </div>
            </div>

            {/* Tier 2 (HERO / RECOMMENDED) */}
            <div className="rounded-xl border-2 border-[#da1884] bg-[#fffdf0] p-6 sm:p-7 text-center shadow-md relative flex flex-col justify-between">
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 rounded bg-[#da1884] px-3 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white shadow-xs">
                MOST POPULAR
              </div>

              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-[#da1884]">
                  TIER 2 · WEEKLY
                </div>
                <h3 className="mt-2 text-xl font-bold text-[#111111]">PERSONAL WEEKLY</h3>

                <div className="mt-5">
                  <span className="text-sm font-medium text-[var(--ink-faint)] line-through mr-2">
                    $24.99/mo
                  </span>
                  <span className="text-3xl font-extrabold text-[#111111]">
                    $17.49<span className="text-xs font-normal text-[var(--ink-faint)]"> / mo</span>
                  </span>
                </div>
                <div className="mt-1 text-[11px] font-bold text-[#da1884]">
                  FOUNDING MEMBER PRICE · 30% OFF
                </div>

                <div className="mt-3 rounded bg-white px-2 py-1 text-[11px] font-bold text-[#111111] border border-[#ffeda8]">
                  ⭐ Best balance of personal guidance and value
                </div>

                <p className="mt-4 text-xs text-[var(--ink-soft)] leading-relaxed border-t border-[#ffeda8] pt-4 font-medium text-[#111111]">
                  Everything above, plus your Saturday written forecast and day by day Action, Steady, Rest guide.
                </p>
              </div>

              <div className="mt-6 pt-4 border-t border-[#ffeda8] text-xs font-bold text-[#da1884]">
                The recommended weekly planning rhythm
              </div>
            </div>

            {/* Tier 3 */}
            <div className="rounded-xl border-2 border-[#ffeda8] bg-white p-6 sm:p-7 text-center shadow-xs flex flex-col justify-between">
              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-[var(--ink-faint)]">
                  TIER 3 · ADVISORY
                </div>
                <h3 className="mt-2 text-xl font-bold">PERSONAL ASTROLOGER</h3>

                <div className="mt-5">
                  <span className="text-sm font-medium text-[var(--ink-faint)] line-through mr-2">
                    $39.99/mo
                  </span>
                  <span className="text-3xl font-extrabold text-[#111111]">
                    $27.99<span className="text-xs font-normal text-[var(--ink-faint)]"> / mo</span>
                  </span>
                </div>
                <div className="mt-1 text-[11px] font-bold text-[#da1884]">
                  FOUNDING MEMBER PRICE · 30% OFF
                </div>

                <div className="mt-3 rounded bg-[var(--wash)] px-2 py-1 text-[11px] font-semibold text-[var(--ink-soft)] border border-[var(--line)]">
                  For when you want Nikita involved in key decisions
                </div>

                <p className="mt-4 text-xs text-[var(--ink-soft)] leading-relaxed border-t border-[var(--line)] pt-4">
                  Everything above, plus up to 3 personal questions a month, answered directly by Nikita.
                </p>
              </div>

              <div className="mt-6 pt-4 border-t border-[var(--line)] text-xs text-[var(--ink-faint)]">
                Up to 3 focused questions a month
              </div>
            </div>
          </div>

          {/* Transparent Disclaimer */}
          <div className="mt-10 rounded-xl border border-[var(--line)] bg-white p-5 max-w-[760px] mx-auto text-xs text-[var(--ink-soft)] leading-relaxed shadow-2xs">
            <strong className="text-[#111111]">A quick note:</strong> Astraeon is a timing and reflection tool, not financial, legal, or medical advice. Use your windows alongside the professionals who handle those decisions, not instead of them.
          </div>
        </div>
      </section>

      {/* ── Section 10: The Streamlined Waitlist Form ─────────────────── */}
      <section id="waitlist-form" className="py-16 sm:py-24 bg-[#faf9f6] scroll-mt-12">
        <div className="mx-auto max-w-[620px] px-5 sm:px-8">
          <div className="sales-card rounded-2xl border-2 border-[#ffeda8] p-7 sm:p-10 shadow-lg bg-white">
            {!submitted ? (
              <div>
                <div className="text-center">
                  <p className="text-xs sm:text-sm font-semibold text-[#111111] mb-4 bg-[#fffdf0] border border-[#ffeda8] p-2.5 rounded-xl">
                    You can keep finding out on Tuesday that Tuesday was not your day. Or you can know that on Sunday.
                  </p>
                  <span className="text-[11px] font-bold uppercase tracking-widest text-[#da1884]">
                    ENROLLMENT OPENS SEPTEMBER 26 · 28 OF 40 FOUNDING SPOTS REMAINING
                  </span>
                  <h2 className="mt-2 text-2xl sm:text-3xl font-extrabold text-[#111111]">
                    UNLOCK YOUR CHEAT CODE
                  </h2>
                  <p className="mt-2 text-sm text-[var(--ink-soft)]">
                    No payment today · 30% founding rate · Guidance begins October 1
                  </p>
                </div>

                <form onSubmit={handleSubmit} className="mt-8 space-y-5">
                  {/* First Name */}
                  <div>
                    <label htmlFor="first_name" className="sales-label">
                      First Name <span className="text-[#da1884]">*</span>
                    </label>
                    <input
                      id="first_name"
                      type="text"
                      required
                      placeholder="Your first name"
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                      className="sales-field focus:border-[#da1884]"
                    />
                  </div>

                  {/* Email */}
                  <div>
                    <label htmlFor="waitlist_email" className="sales-label">
                      Email Address <span className="text-[#da1884]">*</span>
                    </label>
                    <input
                      id="waitlist_email"
                      type="email"
                      required
                      placeholder="Where should I send your Sept 26 invitation?"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="sales-field focus:border-[#da1884]"
                    />
                    <p className="mt-1 text-xs text-[var(--ink-faint)]">
                      I will only email you regarding your founding membership. Zero spam.
                    </p>
                  </div>

                  {/* Membership Tier Preference (Pre-selected to Tier 2) */}
                  <div className="pt-1">
                    <label className="sales-label">
                      Select your preferred membership level
                    </label>
                    <div className="mt-2.5 space-y-2.5">
                      {TIER_OPTIONS.map((tier) => {
                        const active = selectedTier === tier.id;
                        return (
                          <button
                            type="button"
                            key={tier.id}
                            onClick={() => setSelectedTier(tier.id)}
                            className={`w-full text-left rounded-xl border p-3.5 transition flex items-center justify-between ${
                              active
                                ? "border-2 border-[#da1884] bg-[#fffdf0] shadow-sm ring-1 ring-[#da1884]/20"
                                : "border-[var(--line)] bg-[var(--wash)] hover:border-[#da1884]/60"
                            }`}
                          >
                            <div className="pr-2">
                              <div className="flex items-center gap-2">
                                <span className="text-xs font-bold text-[#111111]">
                                  {tier.name}
                                </span>
                                {tier.recommended ? (
                                  <span className="rounded bg-[#da1884] px-1.5 py-0.2 text-[9px] font-bold text-white uppercase">
                                    Recommended
                                  </span>
                                ) : null}
                              </div>
                              <p className="mt-0.5 text-[11px] text-[var(--ink-soft)] leading-snug">
                                {tier.tagline}
                              </p>
                            </div>
                            <div className="text-right shrink-0">
                              <div className="text-[10px] text-[var(--ink-faint)] line-through">
                                {tier.regular}
                              </div>
                              <div className="text-xs font-extrabold text-[#da1884]">
                                {tier.founding}
                              </div>
                            </div>
                          </button>
                        );
                      })}

                      {/* Not sure yet option styled subtly */}
                      <button
                        type="button"
                        onClick={() => setSelectedTier("undecided")}
                        className={`w-full text-center py-2 text-xs transition rounded ${
                          selectedTier === "undecided"
                            ? "font-bold text-[#da1884] bg-[#da1884]/5 border border-[#da1884]/30"
                            : "text-[var(--ink-faint)] hover:text-[#111111]"
                        }`}
                      >
                        Not sure yet? Click here to decide when enrollment opens on September 26.
                      </button>
                    </div>
                  </div>

                  {/* Optional Note */}
                  <div className="pt-1">
                    <label htmlFor="note" className="sales-label">
                      Anything specific you&rsquo;d like to mention?{" "}
                      <span className="font-normal text-[var(--ink-faint)]">(Optional)</span>
                    </label>
                    <textarea
                      id="note"
                      rows={2}
                      placeholder="e.g. Favorable dates for my upcoming launch or career shift..."
                      value={note}
                      onChange={(e) => setNote(e.target.value)}
                      className="sales-field resize-y focus:border-[#da1884]"
                    />
                  </div>

                  {/* Consent Checkbox (Pre-checked by default) */}
                  <div className="pt-2">
                    <label className="flex items-start gap-2.5 cursor-pointer text-xs text-[#444444] select-none">
                      <input
                        type="checkbox"
                        checked={consent}
                        onChange={(e) => setConsent(e.target.checked)}
                        className="mt-0.5 h-4 w-4 rounded border-gray-300 text-[#da1884] focus:ring-[#da1884] accent-[#da1884] cursor-pointer"
                      />
                      <span className="leading-snug text-[11.5px] text-[var(--ink-soft)]">
                        I agree to receive personalized astrology updates, timing forecasts, and priority enrollment notices from Astraeon.
                      </span>
                    </label>
                  </div>

                  {/* Submit CTA */}
                  <div className="pt-2">
                    <button
                      type="submit"
                      disabled={submitting}
                      className="sales-btn w-full text-base font-extrabold hover:bg-[#da1884]"
                    >
                      {submitting ? "RESERVING YOUR PLACE…" : "RESERVE YOUR FOUNDING PLACE (28 SPOTS LEFT) →"}
                    </button>
                    <p className="mt-2.5 text-center text-xs text-[var(--ink-faint)]">
                      No payment today · 30% founding discount · Enrollment opens September 26
                    </p>
                  </div>
                </form>
              </div>
            ) : (
              /* Success State */
              <div className="text-center py-6">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#da1884]/10 text-[#da1884]">
                  <CheckCircle2 className="h-10 w-10 text-[#da1884]" />
                </div>

                <span className="mt-6 inline-block text-[11px] font-bold uppercase tracking-widest text-[#da1884]">
                  CONFIRMATION RECEIVED
                </span>
                <h3 className="mt-2 text-2xl sm:text-3xl font-extrabold text-[#111111]">
                  YOU&rsquo;RE ON THE LIST.
                </h3>

                <p className="sales-prose mt-4 text-lg text-[var(--ink-soft)] max-w-[480px] mx-auto">
                  Thank you, <strong>{firstName || "friend"}</strong>. You are registered among the
                  first 40 members. I will email you at <strong>{email}</strong> on <strong>September 26</strong> with
                  your founding link and 30% discount.
                </p>

                <div className="mt-6 rounded-lg border-2 border-[#ffeda8] bg-[#fffdf5] p-4 text-left text-xs space-y-1.5 text-[var(--ink-soft)]">
                  <div className="font-bold text-[#111111]">YOUR RESERVED SELECTION:</div>
                  <p>
                    <strong>Tier Preference:</strong>{" "}
                    {TIER_OPTIONS.find((t) => t.id === selectedTier)?.name || "Personal Weekly"}
                  </p>
                  <p className="pt-2 text-[11px] text-[var(--ink-faint)] border-t border-[var(--line)]">
                    No payment was charged today. First monthly calendar arrives Oct 1.
                  </p>
                </div>

                <div className="mt-6 text-center text-xs text-[var(--ink-faint)]">
                  Thank you for being part of Astraeon.
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ── Section 11: Updated FAQ ─────────────────────────────────── */}
      <section className="py-16 sm:py-24 bg-white border-b border-[var(--line)]">
        <div className="mx-auto max-w-[760px] px-5 sm:px-8">
          <div className="text-center mb-12">
            <span className="text-[11px] font-bold uppercase tracking-widest text-[#da1884]">
              QUESTIONS & ANSWERS
            </span>
            <h2 className="mt-2 text-3xl sm:text-4xl font-extrabold tracking-tight text-[#111111]">
              FREQUENTLY ASKED
            </h2>
          </div>

          <div className="divide-y divide-[var(--line)] border-y border-[var(--line)]">
            {FAQS.map((faq, index) => {
              const isOpen = openFaq === index;
              return (
                <div key={index} className="py-5">
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : index)}
                    className="flex w-full items-center justify-between text-left text-base font-bold text-[#111111] hover:text-[#da1884] transition"
                  >
                    <span>{faq.q}</span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 transition-transform duration-200 text-[var(--ink-faint)] ${
                        isOpen ? "rotate-180 text-[#da1884]" : ""
                      }`}
                    />
                  </button>
                  {isOpen ? (
                    <p className="mt-3 text-sm text-[var(--ink-soft)] leading-relaxed pr-6">
                      {faq.a}
                    </p>
                  ) : null}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── Footer ──────────────────────────────────────────────────── */}
      <footer className="py-10 bg-white text-center text-xs text-[var(--ink-faint)]">
        <div className="mx-auto max-w-[1240px] px-5 sm:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            © {new Date().getFullYear()} Astraeon · Personalized Vedic Astrology by Nikita.
          </div>
          <div className="flex items-center gap-6">
            <Link to="/" className="hover:text-[#111111]">
              Astraeon Home
            </Link>
            <a href="mailto:nikita.astraeon@gmail.com" className="hover:text-[#111111]">
              Contact Nikita
            </a>
          </div>
        </div>
        <div className="mt-4 text-[11px] text-[var(--ink-faint)] max-w-[680px] mx-auto px-4">
          Astrological timing is provided for personal reflection and guidance, and does not constitute financial, legal, or medical advice.
        </div>
      </footer>

      {/* ── Sticky Mobile CTA Bar ────────────────────────────────────── */}
      {showStickyCta && (
        <div className="fixed bottom-0 left-0 right-0 z-50 sm:hidden border-t-2 border-[#ffeda8] bg-white/95 backdrop-blur-md p-3 shadow-lg animate-in slide-in-from-bottom duration-200">
          <div className="flex items-center justify-between gap-3">
            <div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-[#da1884]">
                Opens Sept 26 · 28 Spots Left
              </div>
              <div className="text-xs font-extrabold text-[#111111]">Zero payment today</div>
            </div>
            <button
              onClick={scrollToForm}
              className="rounded bg-[#da1884] px-4 py-2 text-xs font-extrabold text-white transition hover:bg-[#111111]"
            >
              Reserve Spot →
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
