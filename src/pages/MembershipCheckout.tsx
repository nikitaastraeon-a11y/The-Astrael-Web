import { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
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
  Lock,
  CreditCard,
  ShieldCheck,
} from "lucide-react";
import { DODO_TIERS, getDodoCheckoutUrl } from "@/lib/dodo";

/**
 * ASTRAEON PERSONAL ASTROLOGY MEMBERSHIP — LIVE CHECKOUT & PAYMENT PAGE
 *
 * Full live enrollment page with Birth Chart details capture + Dodo Payments integration.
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

const TIME_SOURCES = [
  "Birth certificate (Exact)",
  "Hospital record",
  "A parent's memory",
  "Family horoscope / janam kundli",
  "Approximate (within 30 mins)",
  "I am not sure of the exact time",
];

const FAQS = [
  {
    q: "When does my guidance begin after payment?",
    a: "Your guidance begins on October 1, 2026 with your personalized Monthly Timing Calendar. Starting that week, your Saturday weekly forecasts and daily Hora timing matrix will be delivered to your inbox every Saturday morning.",
  },
  {
    q: "What payment methods are supported?",
    a: "We support all major international Credit/Debit cards (Visa, Mastercard, American Express), Apple Pay, Google Pay, and UPI for Indian clients, processed securely through Dodo Payments.",
  },
  {
    q: "How does the 30% founding discount work?",
    a: "By enrolling as a founding member today, your 30% discount ($8.39/mo, $17.49/mo, or $27.99/mo) is locked in permanently for as long as you maintain your active membership.",
  },
  {
    q: "What if I do not know my exact time of birth?",
    a: "Enter your closest approximate time and select 'Approximate' or 'Not sure'. Nikita will calculate your primary planetary periods and analyze the chart accordingly.",
  },
  {
    q: "Can I upgrade, downgrade, or cancel anytime?",
    a: "Yes. You can manage, upgrade, downgrade, or cancel your subscription at any time with zero hassle from your member email link.",
  },
  {
    q: "Is this personalized to my chart or a generic Sun sign horoscope?",
    a: "It is 100% tailored to your unique Vedic birth chart degrees and live planetary transits. This is not a generic sun-sign horoscope written for millions of people. It is computed specifically for you.",
  },
  {
    q: "How do the personal questions work on the Personal Astrologer tier?",
    a: "You receive up to 3 focused personal astrology questions each month for significant career moves, contracts, or relationship timing, answered directly and thoughtfully by Nikita.",
  },
];

// Sample Day and Night Hora matrix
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

export default function MembershipCheckout() {
  const navigate = useNavigate();

  // Form State
  const [firstName, setFirstName] = useState("");
  const [email, setEmail] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [birthDate, setBirthDate] = useState("");
  const [birthTime, setBirthTime] = useState("");
  const [timeSource, setTimeSource] = useState("Birth certificate (Exact)");
  const [birthPlace, setBirthPlace] = useState("");
  const [selectedTier, setSelectedTier] = useState<string>("weekly"); // Pre-selected Tier 2
  const [note, setNote] = useState("");
  const [consent, setConsent] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [showStickyCta, setShowStickyCta] = useState(false);

  // Sample Section interactive state
  const [activeSampleTab, setActiveSampleTab] = useState<"all" | "monthly" | "weekly" | "hora" | "reading">("all");
  const [horaViewMode, setHoraViewMode] = useState<"day" | "night">("day");
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    document.title = "Join Astraeon Membership · Secure Checkout";
    window.scrollTo(0, 0);

    const handleScroll = () => {
      const formEl = document.getElementById("checkout-form");
      if (formEl) {
        const rect = formEl.getBoundingClientRect();
        const pastHero = window.scrollY > 350;
        const formVisible = rect.top < window.innerHeight && rect.bottom > 0;
        setShowStickyCta(pastHero && !formVisible);
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollToSample = (index: number) => {
    if (scrollContainerRef.current) {
      const cardWidth = scrollContainerRef.current.offsetWidth;
      scrollContainerRef.current.scrollTo({
        left: index * (cardWidth * 0.75),
        behavior: "smooth",
      });
    }
  };

  const scrollToCheckout = () => {
    const target = document.getElementById("checkout-form");
    if (target) {
      target.scrollIntoView({ behavior: "smooth" });
    }
  };

  async function handleCheckoutSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email || !firstName || !birthDate || !birthPlace) return;

    setSubmitting(true);

    const tierObj = TIER_OPTIONS.find((t) => t.id === selectedTier) || TIER_OPTIONS[1];

    const orderPayload = {
      name: firstName.trim(),
      email: email.trim().toLowerCase(),
      whatsapp: whatsapp.trim(),
      birthDate,
      birthTime: birthTime || "Not Specified",
      timeSource,
      birthPlace: birthPlace.trim(),
      selectedTier,
      tierName: `${tierObj.name} (${tierObj.founding})`,
      amountUsd: tierObj.founding,
      consent: consent ? "Subscribed" : "No",
      note: note.trim(),
      source: "Astraeon Live Membership Checkout",
      submittedAt: new Date().toISOString(),
    };

    try {
      // 1. Send details to Google Apps Script webhook (adds to Google Sheet)
      await fetch(
        "https://script.google.com/macros/s/AKfycbzNDNxH6fPZSScbdG6pKfylmuXj3jtizE3Tld_VyLK4q4HY4fgYKSLWOmdxz6LELu8-/exec",
        {
          method: "POST",
          mode: "no-cors",
          headers: { "Content-Type": "text/plain;charset=utf-8" },
          body: JSON.stringify(orderPayload),
        }
      ).catch((err) => console.warn("Webhook notice:", err));

      // 2. Save order details locally for confirmation page and admin dashboard
      localStorage.setItem("astraeon_last_membership_order", JSON.stringify(orderPayload));
      const allOrders = JSON.parse(localStorage.getItem("astraeon_membership_orders") || "[]");
      allOrders.unshift(orderPayload);
      localStorage.setItem("astraeon_membership_orders", JSON.stringify(allOrders.slice(0, 100)));

      // 3. Generate Dodo Payments checkout URL with pre-filled email and name
      const dodoUrl = getDodoCheckoutUrl(selectedTier, {
        email: email.trim().toLowerCase(),
        name: firstName.trim(),
      });

      // 4. Redirect to Dodo Payments Checkout
      if (dodoUrl.startsWith("http")) {
        window.location.href = dodoUrl;
      } else {
        navigate(`/membership/thank-you?name=${encodeURIComponent(firstName)}&tier=${encodeURIComponent(tierObj.name)}&email=${encodeURIComponent(email)}`);
      }
    } catch (err) {
      console.error("Checkout submission error:", err);
      navigate(`/membership/thank-you?name=${encodeURIComponent(firstName)}&tier=${encodeURIComponent(tierObj.name)}&email=${encodeURIComponent(email)}`);
    } finally {
      setSubmitting(false);
    }
  }

  const currentTierObj = TIER_OPTIONS.find((t) => t.id === selectedTier) || TIER_OPTIONS[1];

  return (
    <div className="sales min-h-screen bg-white text-[#111111] antialiased selection:bg-[#da1884]/20 selection:text-[#da1884]">
      {/* ── Top Navigation ───────────────────────────────────────────── */}
      <header className="sticky top-0 z-40 border-b border-[var(--line)] bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1240px] items-center justify-between px-5 py-3.5 sm:px-8">
          <Link
            to="/"
            className="text-lg font-extrabold tracking-tight text-[#111111] hover:text-[#da1884] transition"
          >
            ASTRAEON
          </Link>

          <div className="flex items-center gap-3 sm:gap-4">
            <div className="hidden md:inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-800">
              <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>Enrollment Active · 30% Founding Rate</span>
            </div>

            <button
              onClick={scrollToCheckout}
              className="inline-flex items-center gap-1.5 rounded bg-[#da1884] px-4 py-1.5 text-xs font-bold text-white transition hover:bg-[#111111] shadow-xs"
            >
              <span>CLAIM YOUR SPOT →</span>
            </button>
          </div>
        </div>
      </header>

      {/* ── Section 1: Hero with Aesthetic Stickers & Headline ─────────── */}
      <section className="relative overflow-hidden border-b border-[var(--line)] bg-gradient-to-b from-[#fffdf5] via-[#faf9f6] to-white py-12 sm:py-20 lg:py-24">
        {/* ── Left Floating Real Image Stickers (Desktop) ── */}
        <div className="hidden xl:flex flex-col gap-10 absolute left-2 2xl:left-8 top-16 pointer-events-auto z-10 select-none max-w-[280px]">
          {/* Dua Lipa Image Sticker */}
          <div className="relative group flex flex-col items-center">
            <img
              src="/stickers/dua_lipa_sticker.jpg"
              alt="Dua Lipa says she has an astrologer"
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
              <span>28 Founding Spots Left</span>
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

            {/* Primary CTA */}
            <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
              <button
                onClick={scrollToCheckout}
                className="sales-btn w-full sm:w-auto text-base shadow-sm hover:shadow-md hover:bg-[#da1884]"
              >
                <span>UNLOCK YOUR CHEAT CODE →</span>
              </button>
            </div>

            <p className="mt-3 text-xs font-medium text-[var(--ink-faint)]">
              30% founding rate locked in permanently · Guidance begins October 1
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
                <span>400+ Natal Charts Analyzed</span>
              </div>
            </div>

            <p className="sales-prose mt-6 text-base sm:text-lg text-[var(--ink-soft)] leading-relaxed">
              If you have already ordered a Vedic Blueprint, Career Mapping, or Year Ahead Dossier from Nikita, you already know the precision of this work.
            </p>

            <p className="sales-prose mt-4 text-base sm:text-lg text-[var(--ink-soft)] leading-relaxed">
              The membership is the version where you never have to book a new one-off session every time life moves. <strong>Nikita already has your chart on file.</strong> Every month and every Saturday, your guidance updates automatically with live transits.
            </p>

            <div className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-4 text-center">
              <div className="rounded-lg border border-[#ffeda8] bg-white p-4">
                <div className="text-xl font-extrabold text-[#111111]">$8.39<span className="text-xs font-normal text-[var(--ink-faint)]">/mo</span></div>
                <div className="text-xs font-bold text-[#da1884] mt-1">Monthly Calendar</div>
                <div className="text-[11px] text-[var(--ink-faint)] mt-0.5">30 day favorable windows</div>
              </div>
              <div className="rounded-lg border-2 border-[#da1884] bg-white p-4 shadow-sm relative">
                <div className="absolute -top-2.5 right-3 bg-[#da1884] text-white text-[9px] font-extrabold uppercase px-1.5 py-0.2 rounded">
                  Most Popular
                </div>
                <div className="text-xl font-extrabold text-[#da1884]">$17.49<span className="text-xs font-normal text-[var(--ink-faint)]">/mo</span></div>
                <div className="text-xs font-bold text-[#111111] mt-1">Personal Weekly</div>
                <div className="text-[11px] text-[var(--ink-faint)] mt-0.5">Saturday delivery + Hora matrix</div>
              </div>
              <div className="rounded-lg border border-[#ffeda8] bg-white p-4">
                <div className="text-xl font-extrabold text-[#111111]">$27.99<span className="text-xs font-normal text-[var(--ink-faint)]">/mo</span></div>
                <div className="text-xs font-bold text-[#854d0e] mt-1">Personal Astrologer</div>
                <div className="text-[11px] text-[var(--ink-faint)] mt-0.5">Includes 3 personal questions</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Section 3: How The Code Works ─────────────────────────────── */}
      <section className="border-b border-[var(--line)] py-16 sm:py-24 bg-[var(--wash)]">
        <div className="mx-auto max-w-[1080px] px-5 sm:px-8">
          <div className="text-center max-w-[700px] mx-auto mb-16">
            <span className="text-[11px] font-bold uppercase tracking-widest text-[#da1884]">
              HOW IT WORKS
            </span>
            <h2 className="mt-2 text-3xl sm:text-4xl font-extrabold tracking-tight text-[#111111]">
              WHAT YOU ACTUALLY RECEIVE
            </h2>
            <p className="mt-3 text-base text-[var(--ink-soft)]">
              No generic fluff. Continuous, private intelligence calculated for your exact degrees.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="rounded-2xl border border-[var(--line-strong)] bg-white p-7 shadow-xs flex flex-col justify-between">
              <div>
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#ffeda8] text-[#111111] mb-6 font-bold text-lg">
                  01
                </div>
                <h3 className="text-xl font-extrabold text-[#111111]">
                  Your Monthly Timing Dossier
                </h3>
                <p className="mt-3 text-sm text-[var(--ink-soft)] leading-relaxed">
                  Delivered on the 1st of every month. Your full month at a glance: best days for agreements, financial moves, pitch meetings, and high leverage moves, alongside exact caution dates.
                </p>
              </div>
              <div className="mt-6 pt-4 border-t border-[var(--line)] text-xs font-bold text-[#da1884]">
                ✦ Delivered 1st of every month
              </div>
            </div>

            <div className="rounded-2xl border-2 border-[#da1884] bg-white p-7 shadow-md flex flex-col justify-between relative">
              <div className="absolute -top-3 left-6 rounded bg-[#da1884] px-2.5 py-0.5 text-[10px] font-extrabold text-white uppercase tracking-wider">
                Weekly Anchor
              </div>
              <div>
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#da1884] text-white mb-6 font-bold text-lg">
                  02
                </div>
                <h3 className="text-xl font-extrabold text-[#111111]">
                  Saturday Weekly Brief &amp; Hora Matrix
                </h3>
                <p className="mt-3 text-sm text-[var(--ink-soft)] leading-relaxed">
                  Every Saturday morning before your week begins. A 7-day tactical breakdown: which days are Action, Steady, or Rest, plus hourly planetary Hora windows for your location.
                </p>
              </div>
              <div className="mt-6 pt-4 border-t border-[var(--line)] text-xs font-bold text-[#da1884]">
                ✦ Every Saturday at 7:00 AM
              </div>
            </div>

            <div className="rounded-2xl border border-[var(--line-strong)] bg-white p-7 shadow-xs flex flex-col justify-between">
              <div>
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#ffeda8] text-[#111111] mb-6 font-bold text-lg">
                  03
                </div>
                <h3 className="text-xl font-extrabold text-[#111111]">
                  On-Demand Personal Astrologer
                </h3>
                <p className="mt-3 text-sm text-[var(--ink-soft)] leading-relaxed">
                  When major decisions arise (a contract to sign, an interview, a relocation), members on the Astrologer tier can ask up to 3 focused personal astrology questions each month with Nikita.
                </p>
              </div>
              <div className="mt-6 pt-4 border-t border-[var(--line)] text-xs font-bold text-[#da1884]">
                ✦ Up to 3 personal questions/mo
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Section 4: Four Interactive Samples ──────────────────────── */}
      <section className="border-b border-[var(--line)] py-16 sm:py-24 bg-white">
        <div className="mx-auto max-w-[1180px] px-5 sm:px-8">
          <div className="text-center max-w-[700px] mx-auto mb-10">
            <span className="text-[11px] font-bold uppercase tracking-widest text-[#da1884]">
              SAMPLE PREVIEWS
            </span>
            <h2 className="mt-2 text-3xl sm:text-4xl font-extrabold tracking-tight text-[#111111]">
              WHAT YOUR DELIVERABLES LOOK LIKE
            </h2>
            <p className="mt-3 text-base text-[var(--ink-soft)]">
              Real examples of the monthly dossier, weekly plan, hora matrix, and written forecasts you receive.
            </p>
          </div>

          <div className="flex items-center justify-center gap-2 mb-8 flex-wrap">
            <button
              onClick={() => setActiveSampleTab("all")}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition ${
                activeSampleTab === "all"
                  ? "bg-[#111111] text-white shadow-xs"
                  : "bg-[var(--wash)] text-[var(--ink-soft)] hover:bg-[#ffeda8]/50"
              }`}
            >
              All 4 Deliverables
            </button>
            <button
              onClick={() => { setActiveSampleTab("monthly"); scrollToSample(0); }}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition ${
                activeSampleTab === "monthly"
                  ? "bg-[#111111] text-white shadow-xs"
                  : "bg-[var(--wash)] text-[var(--ink-soft)] hover:bg-[#ffeda8]/50"
              }`}
            >
              1. Monthly Calendar
            </button>
            <button
              onClick={() => { setActiveSampleTab("weekly"); scrollToSample(1); }}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition ${
                activeSampleTab === "weekly"
                  ? "bg-[#111111] text-white shadow-xs"
                  : "bg-[var(--wash)] text-[var(--ink-soft)] hover:bg-[#ffeda8]/50"
              }`}
            >
              2. Weekly Tactical Plan
            </button>
            <button
              onClick={() => { setActiveSampleTab("hora"); scrollToSample(2); }}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition ${
                activeSampleTab === "hora"
                  ? "bg-[#111111] text-white shadow-xs"
                  : "bg-[var(--wash)] text-[var(--ink-soft)] hover:bg-[#ffeda8]/50"
              }`}
            >
              3. Hourly Hora Matrix
            </button>
            <button
              onClick={() => { setActiveSampleTab("reading"); scrollToSample(3); }}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition ${
                activeSampleTab === "reading"
                  ? "bg-[#111111] text-white shadow-xs"
                  : "bg-[var(--wash)] text-[var(--ink-soft)] hover:bg-[#ffeda8]/50"
              }`}
            >
              4. Written Reading
            </button>
          </div>

          <div
            ref={scrollContainerRef}
            className="flex gap-6 overflow-x-auto pb-6 pt-2 snap-x snap-mandatory no-scrollbar"
          >
            {/* Card 1 */}
            <div className="w-[320px] sm:w-[380px] shrink-0 snap-center rounded-2xl border-2 border-[#ffeda8] bg-[#fffdf5] p-6 shadow-sm flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between border-b border-[#ffeda8] pb-3">
                  <span className="text-[11px] font-extrabold uppercase text-[#da1884]">
                    DELIVERABLE 01
                  </span>
                  <span className="rounded bg-[#ffeda8] px-2 py-0.5 text-[10px] font-bold text-[#111111]">
                    Monthly 1st
                  </span>
                </div>
                <h4 className="mt-3 text-lg font-extrabold text-[#111111]">
                  Personal Monthly Calendar
                </h4>
                <p className="mt-2 text-xs text-[var(--ink-soft)] leading-relaxed">
                  30 day timeline highlighting your Fortune Days, Contract Signings, and Low Energy Caution Windows.
                </p>
                <div className="mt-4 rounded-lg bg-white border border-[#ffeda8] p-3 text-xs space-y-2">
                  <div className="flex items-center justify-between text-emerald-800 font-bold">
                    <span>✦ Sept 04 · Jupiter Trine</span>
                    <span className="text-[10px] bg-emerald-100 px-1.5 py-0.2 rounded">Prime Launch</span>
                  </div>
                  <div className="flex items-center justify-between text-amber-800 font-bold">
                    <span>✦ Sept 18 · Moon in 8th</span>
                    <span className="text-[10px] bg-amber-100 px-1.5 py-0.2 rounded">Low Energy</span>
                  </div>
                  <div className="flex items-center justify-between text-emerald-800 font-bold">
                    <span>✦ Sept 24 · Venus Transit</span>
                    <span className="text-[10px] bg-emerald-100 px-1.5 py-0.2 rounded">Money Talk</span>
                  </div>
                </div>
              </div>
              <div className="mt-6 pt-3 border-t border-[#ffeda8] text-[11px] font-bold text-[#da1884]">
                Included in all 3 tiers
              </div>
            </div>

            {/* Card 2 */}
            <div className="w-[320px] sm:w-[380px] shrink-0 snap-center rounded-2xl border-2 border-[#da1884] bg-white p-6 shadow-md flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between border-b border-[var(--line)] pb-3">
                  <span className="text-[11px] font-extrabold uppercase text-[#da1884]">
                    DELIVERABLE 02
                  </span>
                  <span className="rounded bg-[#da1884] px-2 py-0.5 text-[10px] font-bold text-white">
                    Every Saturday
                  </span>
                </div>
                <h4 className="mt-3 text-lg font-extrabold text-[#111111]">
                  Weekly Tactical Action Plan
                </h4>
                <p className="mt-2 text-xs text-[var(--ink-soft)] leading-relaxed">
                  7-day tactical breakdown labeling each day as Action, Steady, or Rest so you move with your energy.
                </p>
                <div className="mt-4 rounded-lg bg-[var(--wash)] p-3 text-xs space-y-1.5">
                  <div className="flex justify-between font-bold text-[#111111]">
                    <span>Monday: Rest &amp; Prep</span>
                    <span className="text-[10px] text-[var(--ink-faint)]">Internal focus</span>
                  </div>
                  <div className="flex justify-between font-bold text-[#da1884]">
                    <span>Wednesday: Action Day</span>
                    <span className="text-[10px] bg-[#da1884]/10 px-1 rounded">Pitch / Sign</span>
                  </div>
                  <div className="flex justify-between font-bold text-[#111111]">
                    <span>Friday: Social &amp; Steady</span>
                    <span className="text-[10px] text-[var(--ink-faint)]">Wrap up deals</span>
                  </div>
                </div>
              </div>
              <div className="mt-6 pt-3 border-t border-[var(--line)] text-[11px] font-bold text-[#da1884]">
                Included in Weekly &amp; Astrologer tiers
              </div>
            </div>

            {/* Card 3 */}
            <div className="w-[320px] sm:w-[380px] shrink-0 snap-center rounded-2xl border-2 border-[#ffeda8] bg-[#fffdf5] p-6 shadow-sm flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between border-b border-[#ffeda8] pb-3">
                  <span className="text-[11px] font-extrabold uppercase text-[#854d0e]">
                    DELIVERABLE 03
                  </span>
                  <span className="rounded bg-[#ffeda8] px-2 py-0.5 text-[10px] font-bold text-[#111111]">
                    Hourly Timing
                  </span>
                </div>
                <h4 className="mt-3 text-lg font-extrabold text-[#111111]">
                  Hourly Planetary Hora Matrix
                </h4>
                <p className="mt-2 text-xs text-[var(--ink-soft)] leading-relaxed">
                  Calculated sunrise to sunset for your exact location. Know the exact 60-minute window for outreach or important talks.
                </p>
                <div className="mt-4 rounded-lg bg-white border border-[#ffeda8] p-3 text-xs space-y-1.5">
                  <div className="flex justify-between text-xs font-bold text-[#111111]">
                    <span>06:58 AM - 08:02 AM</span>
                    <span className="text-emerald-700 font-extrabold">Jupiter (Fruitful)</span>
                  </div>
                  <div className="flex justify-between text-xs font-bold text-[#111111]">
                    <span>11:13 AM - 12:16 PM</span>
                    <span className="text-blue-700 font-extrabold">Mercury (Comms)</span>
                  </div>
                </div>
              </div>
              <div className="mt-6 pt-3 border-t border-[#ffeda8] text-[11px] font-bold text-[#da1884]">
                Included in Weekly &amp; Astrologer tiers
              </div>
            </div>

            {/* Card 4 */}
            <div className="w-[320px] sm:w-[380px] shrink-0 snap-center rounded-2xl border-2 border-[#ffeda8] bg-white p-6 shadow-sm flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between border-b border-[var(--line)] pb-3">
                  <span className="text-[11px] font-extrabold uppercase text-purple-700">
                    DELIVERABLE 04
                  </span>
                  <span className="rounded bg-purple-100 px-2 py-0.5 text-[10px] font-bold text-purple-800">
                    Written Reading
                  </span>
                </div>
                <h4 className="mt-3 text-lg font-extrabold text-[#111111]">
                  Deep Written Transit Reading
                </h4>
                <p className="mt-2 text-xs text-[var(--ink-soft)] leading-relaxed">
                  In-depth prose explaining the &ldquo;why&rdquo; behind your transits in love, career, and money, with actionable guidance.
                </p>
                <p className="mt-4 text-xs italic text-[var(--ink-soft)] border-l-2 border-[#da1884] pl-3">
                  &ldquo;With Jupiter activating your 10th house this month, administrative blocks clear up rapidly after Wednesday...&rdquo;
                </p>
              </div>
              <div className="mt-6 pt-3 border-t border-[var(--line)] text-[11px] font-bold text-[#da1884]">
                Included in all 3 tiers
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Section 5: Differentiation — "Not a Generic Horoscope" + Marquee ─ */}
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
            <div className="pointer-events-none absolute left-0 top-0 bottom-0 w-16 sm:w-32 bg-gradient-to-r from-[#111111] to-transparent z-10" />
            <div className="pointer-events-none absolute right-0 top-0 bottom-0 w-16 sm:w-32 bg-gradient-to-l from-[#111111] to-transparent z-10" />

            <div className="animate-marquee gap-5 flex items-center">
              {[
                { paper: "THE DAILY GAZETTE", date: "OCTOBER 14, 1984 · PAGE 28", sign: "ARIES (MAR 21 · APR 19)", body: "“You may receive unexpected news today. Wear blue for financial luck and keep smiling.”", stamp: "✕ 1 SIZE FITS ALL GUESS" },
                { paper: "MORNING CHRONICLE", date: "CLASSIFIEDS · NO. 402", sign: "TAURUS (APR 20 · MAY 20)", body: "“A busy day ahead. Someone at work might surprise you. Avoid large purchases on Tuesday.”", stamp: "✕ ZERO TRANSIT MATH" },
                { paper: "METROPOLITAN HERALD", date: "DAILY ASTROLOGY COLUMN", sign: "GEMINI (MAY 21 · JUN 20)", body: "“Communication is key this week. Pack your bags for a spontaneous road trip with friends.”", stamp: "✕ NO RISING SIGN" },
                { paper: "SUNDAY TRIBUNE", date: "WEEKEND LIFESTYLE · VOL. 12", sign: "LEO (JUL 23 · AUG 22)", body: "“Your natural confidence shines bright today. Great things are coming your way soon.”", stamp: "✕ VAGUE FLATTERY" },
                { paper: "EVENING STAR DISPATCH", date: "CITY EDITION · PAGE 14", sign: "SCORPIO (OCT 23 · NOV 21)", body: "“A mysterious message could change your mood. Keep your secrets close and trust your gut.”", stamp: "✕ 0° DEGREE ACCURACY" },
                { paper: "THE DAILY LEDGER", date: "NATIONAL CIRCULATION", sign: "SAGITTARIUS (NOV 22 · DEC 21)", body: "“Adventure is knocking on your door. Take risks and do not be afraid of big changes.”", stamp: "✕ WRITTEN FOR 500M PEOPLE" },
                { paper: "THE DAILY GAZETTE", date: "OCTOBER 14, 1984 · PAGE 28", sign: "ARIES (MAR 21 · APR 19)", body: "“You may receive unexpected news today. Wear blue for financial luck and keep smiling.”", stamp: "✕ 1 SIZE FITS ALL GUESS" },
                { paper: "MORNING CHRONICLE", date: "CLASSIFIEDS · NO. 402", sign: "TAURUS (APR 20 · MAY 20)", body: "“A busy day ahead. Someone at work might surprise you. Avoid large purchases on Tuesday.”", stamp: "✕ ZERO TRANSIT MATH" },
                { paper: "METROPOLITAN HERALD", date: "DAILY ASTROLOGY COLUMN", sign: "GEMINI (MAY 21 · JUN 20)", body: "“Communication is key this week. Pack your bags for a spontaneous road trip with friends.”", stamp: "✕ NO RISING SIGN" },
                { paper: "SUNDAY TRIBUNE", date: "WEEKEND LIFESTYLE · VOL. 12", sign: "LEO (JUL 23 · AUG 22)", body: "“Your natural confidence shines bright today. Great things are coming your way soon.”", stamp: "✕ VAGUE FLATTERY" },
                { paper: "EVENING STAR DISPATCH", date: "CITY EDITION · PAGE 14", sign: "SCORPIO (OCT 23 · NOV 21)", body: "“A mysterious message could change your mood. Keep your secrets close and trust your gut.”", stamp: "✕ 0° DEGREE ACCURACY" },
                { paper: "THE DAILY LEDGER", date: "NATIONAL CIRCULATION", sign: "SAGITTARIUS (NOV 22 · DEC 21)", body: "“Adventure is knocking on your door. Take risks and do not be afraid of big changes.”", stamp: "✕ WRITTEN FOR 500M PEOPLE" },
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

      {/* ── Section 6: The Founding Offer ────────────────────────────── */}
      <section className="border-b border-[var(--line)] py-16 sm:py-24 bg-[#fffdf5]">
        <div className="mx-auto max-w-[1140px] px-5 sm:px-8">
          <div className="text-center max-w-[700px] mx-auto mb-14">
            <span className="text-[11px] font-bold uppercase tracking-widest text-[#da1884]">
              FOUNDING MEMBERSHIP
            </span>
            <h2 className="mt-2 text-3xl sm:text-5xl font-extrabold tracking-tight text-[#111111]">
              LOCKED IN 30% FOUNDING RATE
            </h2>
            <p className="mt-3 text-base text-[var(--ink-soft)]">
              Lock in your founding price for life. Cancel or modify anytime.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8 items-stretch">
            {TIER_OPTIONS.map((tier) => {
              const isSelected = selectedTier === tier.id;
              return (
                <div
                  key={tier.id}
                  onClick={() => {
                    setSelectedTier(tier.id);
                    scrollToCheckout();
                  }}
                  className={`rounded-2xl border-2 p-7 transition flex flex-col justify-between relative cursor-pointer ${
                    tier.recommended
                      ? "border-[#da1884] bg-white shadow-xl ring-2 ring-[#da1884]/20"
                      : isSelected
                      ? "border-[#111111] bg-white shadow-md"
                      : "border-[#ffeda8] bg-white hover:border-[#da1884]/50 shadow-xs"
                  }`}
                >
                  {tier.recommended ? (
                    <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 rounded-full bg-[#da1884] px-3.5 py-1 text-[10px] font-extrabold uppercase tracking-wider text-white shadow-sm whitespace-nowrap">
                      Most Popular
                    </div>
                  ) : null}

                  <div>
                    <div className="flex items-center justify-between">
                      <h3 className="text-xl font-extrabold text-[#111111]">
                        {tier.name}
                      </h3>
                      {isSelected ? (
                        <CheckCircle2 className="h-5 w-5 text-[#da1884]" />
                      ) : null}
                    </div>

                    <div className="mt-4 flex items-baseline gap-2">
                      <span className="text-3xl font-extrabold text-[#111111]">
                        {tier.founding}
                      </span>
                      <span className="text-sm font-medium text-[var(--ink-faint)] line-through">
                        {tier.regular}
                      </span>
                    </div>

                    <p className="mt-3 text-xs text-[var(--ink-soft)] leading-relaxed">
                      {tier.tagline}
                    </p>

                    <div className="mt-6 pt-5 border-t border-[var(--line)] space-y-2.5 text-xs text-[#111111]">
                      <div className="flex items-center gap-2">
                        <Check className="h-3.5 w-3.5 text-[#da1884] shrink-0" />
                        <span>Monthly Timing Dossier (1st of month)</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Check className={`h-3.5 w-3.5 shrink-0 ${tier.id === "monthly" ? "text-gray-300" : "text-[#da1884]"}`} />
                        <span className={tier.id === "monthly" ? "text-gray-400 line-through" : ""}>
                          Weekly Saturday Brief &amp; Hora Matrix
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Check className={`h-3.5 w-3.5 shrink-0 ${tier.id === "astrologer" ? "text-[#da1884]" : "text-gray-300"}`} />
                        <span className={tier.id === "astrologer" ? "font-bold text-[#854d0e]" : "text-gray-400 line-through"}>
                          Up to 3 personal questions with Nikita
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-8 pt-4">
                    <button
                      type="button"
                      className={`w-full py-3 rounded-lg text-xs font-extrabold uppercase tracking-wider transition ${
                        isSelected
                          ? "bg-[#da1884] text-white shadow-sm"
                          : "bg-[var(--wash)] text-[#111111] hover:bg-[#ffeda8]"
                      }`}
                    >
                      {isSelected ? "Selected · Enter Details Below ↓" : "Select This Tier"}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── Section 7: Live Checkout Form with Birth Details ──────────── */}
      <section
        id="checkout-form"
        className="py-16 sm:py-24 bg-white border-b border-[var(--line)] scroll-mt-6"
      >
        <div className="mx-auto max-w-[800px] px-5 sm:px-8">
          <div className="text-center mb-10">
            <span className="text-[11px] font-extrabold uppercase tracking-widest text-[#da1884]">
              SECURE ENROLLMENT
            </span>
            <h2 className="mt-2 text-3xl sm:text-5xl font-extrabold tracking-tight text-[#111111]">
              CLAIM YOUR FOUNDING MEMBERSHIP.
            </h2>
            <p className="mt-4 text-base sm:text-lg text-[var(--ink-soft)] max-w-[620px] mx-auto">
              You can keep finding out on Tuesday that Tuesday was not your day. <span className="font-extrabold text-[#111111]">Or you can know that on Sunday.</span>
            </p>
          </div>

          <div className="rounded-2xl border-2 border-[#ffeda8] bg-[#fffdf5] p-6 sm:p-10 shadow-md">
            <form onSubmit={handleCheckoutSubmit} className="space-y-6">
              {/* ── Step 1: Contact Information ── */}
              <div>
                <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#da1884] mb-3">
                  <span>STEP 1</span>
                  <span className="text-gray-300">·</span>
                  <span>CONTACT &amp; DELIVERY</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="first_name" className="sales-label">
                      Full Name <span className="text-[#da1884]">*</span>
                    </label>
                    <input
                      id="first_name"
                      type="text"
                      required
                      placeholder="e.g. Maya Lin"
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                      className="sales-field focus:border-[#da1884]"
                    />
                  </div>

                  <div>
                    <label htmlFor="checkout_email" className="sales-label">
                      Email Address <span className="text-[#da1884]">*</span>
                    </label>
                    <input
                      id="checkout_email"
                      type="email"
                      required
                      placeholder="Where your timing map will arrive"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="sales-field focus:border-[#da1884]"
                    />
                  </div>
                </div>

                <div className="mt-4">
                  <label htmlFor="whatsapp" className="sales-label">
                    WhatsApp Number <span className="font-normal text-[var(--ink-faint)]">(Optional · for timing alert notifications)</span>
                  </label>
                  <input
                    id="whatsapp"
                    type="tel"
                    placeholder="e.g. +1 (555) 000-0000"
                    value={whatsapp}
                    onChange={(e) => setWhatsapp(e.target.value)}
                    className="sales-field focus:border-[#da1884]"
                  />
                </div>
              </div>

              {/* ── Step 2: Birth Chart Details ── */}
              <div className="pt-4 border-t border-[#ffeda8]">
                <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#da1884] mb-1">
                  <span>STEP 2</span>
                  <span className="text-gray-300">·</span>
                  <span>YOUR EXACT BIRTH CHART DATA</span>
                </div>
                <p className="text-xs text-[var(--ink-soft)] mb-4">
                  Nikita computes your planetary transits against these coordinates. Accuracy ensures precise degree timing.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="birth_date" className="sales-label">
                      Date of Birth <span className="text-[#da1884]">*</span>
                    </label>
                    <input
                      id="birth_date"
                      type="date"
                      required
                      value={birthDate}
                      onChange={(e) => setBirthDate(e.target.value)}
                      className="sales-field focus:border-[#da1884]"
                    />
                  </div>

                  <div>
                    <label htmlFor="birth_time" className="sales-label">
                      Time of Birth <span className="text-[#da1884]">*</span>
                    </label>
                    <input
                      id="birth_time"
                      type="time"
                      required
                      value={birthTime}
                      onChange={(e) => setBirthTime(e.target.value)}
                      className="sales-field focus:border-[#da1884]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">
                  <div>
                    <label htmlFor="time_source" className="sales-label">
                      Time Accuracy Source
                    </label>
                    <select
                      id="time_source"
                      value={timeSource}
                      onChange={(e) => setTimeSource(e.target.value)}
                      className="sales-field focus:border-[#da1884]"
                    >
                      {TIME_SOURCES.map((source) => (
                        <option key={source} value={source}>
                          {source}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label htmlFor="birth_place" className="sales-label">
                      Place of Birth (City, Country) <span className="text-[#da1884]">*</span>
                    </label>
                    <input
                      id="birth_place"
                      type="text"
                      required
                      placeholder="e.g. Milan, Italy or New York, USA"
                      value={birthPlace}
                      onChange={(e) => setBirthPlace(e.target.value)}
                      className="sales-field focus:border-[#da1884]"
                    />
                  </div>
                </div>
              </div>

              {/* ── Step 3: Tier Selection ── */}
              <div className="pt-4 border-t border-[#ffeda8]">
                <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#da1884] mb-3">
                  <span>STEP 3</span>
                  <span className="text-gray-300">·</span>
                  <span>CONFIRM MEMBERSHIP TIER</span>
                </div>

                <div className="space-y-3">
                  {TIER_OPTIONS.map((tier) => {
                    const active = selectedTier === tier.id;
                    return (
                      <button
                        key={tier.id}
                        type="button"
                        onClick={() => setSelectedTier(tier.id)}
                        className={`w-full text-left rounded-xl border p-4 transition flex items-center justify-between ${
                          active
                            ? "border-2 border-[#da1884] bg-white shadow-sm ring-1 ring-[#da1884]/20"
                            : "border-[var(--line)] bg-[var(--wash)] hover:border-[#da1884]/60"
                        }`}
                      >
                        <div className="pr-2">
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-extrabold text-[#111111]">
                              {tier.name}
                            </span>
                            {tier.recommended ? (
                              <span className="rounded bg-[#da1884] px-2 py-0.5 text-[9px] font-bold text-white uppercase">
                                Recommended
                              </span>
                            ) : null}
                          </div>
                          <p className="mt-0.5 text-xs text-[var(--ink-soft)] leading-snug">
                            {tier.tagline}
                          </p>
                        </div>
                        <div className="text-right shrink-0">
                          <div className="text-xs text-[var(--ink-faint)] line-through">
                            {tier.regular}
                          </div>
                          <div className="text-base font-extrabold text-[#da1884]">
                            {tier.founding}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* ── Optional Note ── */}
              <div className="pt-2">
                <label htmlFor="note" className="sales-label">
                  Anything specific you&rsquo;d like Nikita to examine in your chart?{" "}
                  <span className="font-normal text-[var(--ink-faint)]">(Optional)</span>
                </label>
                <textarea
                  id="note"
                  rows={2}
                  placeholder="e.g. Favorable dates for an upcoming launch, career pivot, or travel..."
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  className="sales-field resize-y focus:border-[#da1884]"
                />
              </div>

              {/* ── Consent Checkbox ── */}
              <div className="pt-2">
                <label className="flex items-start gap-2.5 cursor-pointer text-xs text-[#444444] select-none">
                  <input
                    type="checkbox"
                    checked={consent}
                    onChange={(e) => setConsent(e.target.checked)}
                    className="mt-0.5 h-4 w-4 rounded border-gray-300 text-[#da1884] focus:ring-[#da1884] accent-[#da1884] cursor-pointer"
                  />
                  <span className="leading-snug text-[11.5px] text-[var(--ink-soft)]">
                    I agree to receive personalized astrology forecasts, favorable timing updates, and timing dossiers from Astraeon.
                  </span>
                </label>
              </div>

              {/* ── Submit to Dodo Payments Checkout ── */}
              <div className="pt-4 border-t border-[#ffeda8]">
                <button
                  type="submit"
                  disabled={submitting}
                  className="sales-btn w-full text-base font-extrabold hover:bg-[#da1884] shadow-md py-4 flex items-center justify-center gap-2"
                >
                  <Lock className="h-4 w-4" />
                  <span>
                    {submitting
                      ? "PREPARING SECURE CHECKOUT…"
                      : `PROCEED TO SECURE CHECKOUT (${currentTierObj.founding}) →`}
                  </span>
                </button>

                <div className="mt-3 flex flex-wrap items-center justify-center gap-4 text-[11px] text-[var(--ink-faint)]">
                  <div className="flex items-center gap-1">
                    <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
                    <span>256-bit Encrypted</span>
                  </div>
                  <span>·</span>
                  <div className="flex items-center gap-1">
                    <CreditCard className="h-3.5 w-3.5 text-[#111111]" />
                    <span>Global Cards · Apple Pay · Google Pay · UPI</span>
                  </div>
                  <span>·</span>
                  <span>Powered by Dodo Payments</span>
                </div>
              </div>
            </form>
          </div>
        </div>
      </section>

      {/* ── Section 8: FAQ ───────────────────────────────────────────── */}
      <section className="py-16 sm:py-24 bg-white border-b border-[var(--line)]">
        <div className="mx-auto max-w-[760px] px-5 sm:px-8">
          <div className="text-center mb-12">
            <span className="text-[11px] font-bold uppercase tracking-widest text-[#da1884]">
              QUESTIONS &amp; ANSWERS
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
                Founding Rate Active
              </div>
              <div className="text-xs font-extrabold text-[#111111]">
                {currentTierObj.name} · {currentTierObj.founding}
              </div>
            </div>
            <button
              onClick={scrollToCheckout}
              className="rounded bg-[#da1884] px-4 py-2 text-xs font-extrabold text-white transition hover:bg-[#111111]"
            >
              ENROLL NOW →
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
