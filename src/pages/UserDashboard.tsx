import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Calendar,
  Sparkles,
  Clock,
  Zap,
  Mail,
  Shield,
  CreditCard,
  ExternalLink,
  ChevronRight,
  Download,
  Send,
  MessageSquare,
  Compass,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  Sun,
  Moon,
  Star,
  Layers,
  LogOut,
  RefreshCw,
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import Navbar from "@/components/Navbar";

interface MemberOrder {
  name: string;
  email: string;
  whatsapp?: string;
  birthDate?: string;
  birthTime?: string;
  timeSource?: string;
  birthPlace?: string;
  tierName?: string;
  selectedTier?: string;
  amountUsd?: string;
  submittedAt?: string;
}

// Sample Monthly Deliverable
const MONTHLY_DELIVERABLES = [
  {
    id: "sept-2026",
    month: "September 2026",
    title: "September 2026 · Personal Timing Dossier",
    status: "Upcoming · Unlocks Sept 1",
    isCurrent: true,
    theme: "Jupiter Transit & 10th House Career Elevation",
    summary:
      "September brings significant momentum for contracts, strategic partnerships, and commercial launches, peaking around the Sept 4-9 window.",
    favorableDays: [
      { date: "Sept 04", desc: "Jupiter Trine · Prime window for contract signings and new ventures", tag: "Prime Launch" },
      { date: "Sept 11", desc: "Mercury Exaltation · High-stakes pitch meetings, negotiations & emails", tag: "High Value" },
      { date: "Sept 24", desc: "Venus Harmonic · Financial talks, rate increases & creative partnerships", tag: "Money Flow" },
    ],
    cautionDays: [
      { date: "Sept 18", desc: "Moon in 8th · Avoid impulsive major purchases, preserve physical energy", tag: "Low Energy" },
      { date: "Sept 29", desc: "Mars/Saturn Square · Potential delays in transit or bureaucracy, stay steady", tag: "Patience" },
    ],
  },
];

// Sample Weekly Deliverable
const WEEKLY_FORECASTS = [
  {
    id: "week-35-2026",
    dates: "Aug 30 – Sept 05, 2026",
    headline: "Week of Strategic Alignment & Forward Momentum",
    energyState: "Action & Clarity",
    badgeColor: "bg-emerald-500/20 text-emerald-300 border-emerald-500/30",
    reading:
      "This week transitions into a powerful forward cycle. Early week (Mon-Tue) favors internal consolidation and paperwork audits, while Thursday and Friday open prime windows for decisive leadership moves and external outreach.",
    days: [
      { day: "Monday, Aug 31", state: "Steady / Prep", type: "steady", tip: "Review details, avoid rushed commitments." },
      { day: "Tuesday, Sept 01", state: "Action", type: "action", tip: "September calendar activation. Great for initiating outreach." },
      { day: "Wednesday, Sept 02", state: "Steady", type: "steady", tip: "Creative flow, team syncs, steady execution." },
      { day: "Thursday, Sept 03", state: "Action", type: "action", tip: "Jupiter harmonic opens. Prime time for agreements." },
      { day: "Friday, Sept 04", state: "Action ⭐", type: "action", tip: "Peak day of the week. Ask for what you want." },
      { day: "Saturday, Sept 05", state: "Rest & Reflection", type: "rest", tip: "Unplug, restorative pause, gratitude." },
      { day: "Sunday, Sept 06", state: "Prep", type: "steady", tip: "Review next week's horizon." },
    ],
  },
];

// Sample Emails from Nikita
const EMAILS_ARCHIVE = [
  {
    id: "email-welcome",
    date: "August 27, 2026",
    from: "Nikita Gupta · Astraeon (nikita.astraeon@gmail.com)",
    subject: "✦ Welcome to Astraeon Membership · Your Chart Calculations Are Underway",
    snippet:
      "Welcome to your living map. I have received your exact birth coordinates and am preparing your chart degrees ahead of our September 1 launch...",
    body: `Hi there,\n\nWelcome to Astraeon Membership! Your founding spot is officially confirmed at your locked-in 30% discount.\n\nI am currently reviewing your birth chart coordinates to calculate your exact rising degree and live planetary periods.\n\nHere is what you can expect next:\n1. On September 1, 2026, your complete September Monthly Timing Calendar will unlock here in your dashboard and arrive in your inbox.\n2. Every Saturday at 7:00 AM, you will receive your tactical weekly breakdown.\n\nIf you have any questions or life changes in the meantime, reply directly to this email.\n\nWarmly,\nNikita Gupta\nAstraeon Astrology`,
  },
];

export default function UserDashboard() {
  const { user, profile, signOut } = useAuth();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState<"today" | "monthly" | "weekly" | "emails" | "ask" | "billing">("today");
  const [memberData, setMemberData] = useState<MemberOrder>({
    name: "Founding Member",
    email: "member@astraeon.com",
    birthDate: "1994-06-15",
    birthTime: "14:30",
    timeSource: "Birth certificate (Exact)",
    birthPlace: "Florence, Italy",
    tierName: "Personal Weekly ($17.49/mo)",
    selectedTier: "weekly",
    amountUsd: "$17.49/mo",
    submittedAt: new Date().toISOString(),
  });

  const [selectedEmail, setSelectedEmail] = useState<any | null>(null);

  // Ask Nikita State
  const [questionText, setQuestionText] = useState("");
  const [questionFocus, setQuestionFocus] = useState("Career & Launch Timing");
  const [submittedQuestions, setSubmittedQuestions] = useState<
    { id: string; question: string; focus: string; submittedAt: string; status: string; answer?: string }[]
  >([
    {
      id: "q-1",
      question: "What is the most supportive window for signing my new client agreement in early September?",
      focus: "Career & Launch Timing",
      submittedAt: "2026-08-26T14:30:00.000Z",
      status: "Answered by Nikita",
      answer:
        "Based on your 10th house Jupiter transit, Thursday September 4 between 10:00 AM and 11:30 AM (Venus Hora) is by far your strongest window. Avoid Tuesday afternoon if possible.",
    },
  ]);
  const [asking, setAsking] = useState(false);
  const [askSuccess, setAskSuccess] = useState(false);

  useEffect(() => {
    document.title = "My Astrology Dashboard · Astraeon Member Portal";

    // Load order data from localStorage if available
    try {
      const stored = localStorage.getItem("astraeon_last_membership_order");
      if (stored) {
        const parsed = JSON.parse(stored);
        setMemberData((prev) => ({
          ...prev,
          name: parsed.name || profile?.full_name || prev.name,
          email: parsed.email || profile?.email || prev.email,
          whatsapp: parsed.whatsapp || prev.whatsapp,
          birthDate: parsed.birthDate || prev.birthDate,
          birthTime: parsed.birthTime || prev.birthTime,
          timeSource: parsed.timeSource || prev.timeSource,
          birthPlace: parsed.birthPlace || prev.birthPlace,
          tierName: parsed.tierName || prev.tierName,
          selectedTier: parsed.selectedTier || prev.selectedTier,
          amountUsd: parsed.amountUsd || prev.amountUsd,
          submittedAt: parsed.submittedAt || prev.submittedAt,
        }));
      } else if (profile) {
        setMemberData((prev) => ({
          ...prev,
          name: profile.full_name || prev.name,
          email: profile.email || prev.email,
        }));
      }
    } catch {
      // safe fallback
    }
  }, [profile]);

  const handleAskSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!questionText.trim()) return;

    setAsking(true);
    const newQ = {
      id: `q-${Date.now()}`,
      question: questionText.trim(),
      focus: questionFocus,
      submittedAt: new Date().toISOString(),
      status: "Reviewing with Nikita",
    };

    try {
      // Send question payload to webhook
      await fetch(
        "https://script.google.com/macros/s/AKfycbzNDNxH6fPZSScbdG6pKfylmuXj3jtizE3Tld_VyLK4q4HY4fgYKSLWOmdxz6LELu8-/exec",
        {
          method: "POST",
          mode: "no-cors",
          headers: { "Content-Type": "text/plain;charset=utf-8" },
          body: JSON.stringify({
            action: "member_question",
            name: memberData.name,
            email: memberData.email,
            focus: questionFocus,
            question: questionText.trim(),
            submittedAt: new Date().toISOString(),
          }),
        }
      ).catch(() => {});

      setSubmittedQuestions([newQ, ...submittedQuestions]);
      setQuestionText("");
      setAskSuccess(true);
      setTimeout(() => setAskSuccess(false), 4000);
    } catch (err) {
      console.error(err);
    } finally {
      setAsking(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0b0d13] text-slate-100 antialiased selection:bg-[#da1884]/30 selection:text-[#ffeda8]">
      {/* ── Top Header Navigation ───────────────────────────────────────── */}
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#0b0d13]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-3.5 sm:px-8">
          <div className="flex items-center gap-3">
            <Link
              to="/"
              className="text-base font-extrabold tracking-tight text-white hover:text-[#da1884] transition"
            >
              ASTRAEON
            </Link>
            <span className="hidden sm:inline-block text-slate-600">/</span>
            <span className="hidden sm:inline-block text-xs font-bold text-slate-400">
              Member Portal
            </span>
          </div>

          <div className="flex items-center gap-3">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-[#da1884]/40 bg-[#da1884]/15 px-3 py-1 text-[11px] font-extrabold text-[#ffeda8]">
              <Sparkles className="h-3 w-3 text-[#da1884]" />
              <span>Founding Member</span>
            </div>

            <Link
              to="/"
              className="hidden md:inline-flex items-center gap-1 text-xs font-semibold text-slate-400 hover:text-white transition"
            >
              Public Site
            </Link>
          </div>
        </div>
      </header>

      {/* ── Main Container ───────────────────────────────────────────── */}
      <main className="mx-auto max-w-7xl px-5 py-8 sm:px-8 space-y-8">
        {/* ── Welcome & Founding Member Banner ── */}
        <div className="rounded-2xl border border-[#ffeda8]/30 bg-gradient-to-r from-[#1b1424] via-[#141722] to-[#0f1118] p-6 sm:p-8 shadow-2xl relative overflow-hidden">
          <div className="absolute right-0 top-0 translate-x-12 -translate-y-12 h-64 w-64 rounded-full bg-[#da1884]/15 blur-3xl pointer-events-none" />

          <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 relative z-10">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full bg-[#ffeda8]/10 border border-[#ffeda8]/30 px-3 py-1 text-[11px] font-extrabold text-[#ffeda8] uppercase tracking-wider mb-3">
                <span>✦</span>
                <span>Active Living Map · {memberData.tierName || "Personal Weekly"}</span>
              </div>

              <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-white">
                WELCOME, {memberData.name.toUpperCase()}.
              </h1>
              <p className="mt-2 text-sm text-slate-300 max-w-2xl leading-relaxed">
                Your Vedic birth chart is mapped against active planetary transits. Your continuous guidance begins on <strong>September 1, 2026</strong>.
              </p>

              {/* Natal Coordinates Snippet */}
              <div className="mt-4 flex flex-wrap items-center gap-3 text-xs text-slate-400">
                <span className="flex items-center gap-1 bg-black/40 border border-white/10 px-2.5 py-1 rounded">
                  <Calendar className="h-3.5 w-3.5 text-[#ffeda8]" />
                  <span>DOB: {memberData.birthDate || "Configured"}</span>
                </span>
                <span className="flex items-center gap-1 bg-black/40 border border-white/10 px-2.5 py-1 rounded">
                  <Clock className="h-3.5 w-3.5 text-[#ffeda8]" />
                  <span>Time: {memberData.birthTime || "Exact"}</span>
                </span>
                <span className="flex items-center gap-1 bg-black/40 border border-white/10 px-2.5 py-1 rounded">
                  <Compass className="h-3.5 w-3.5 text-[#ffeda8]" />
                  <span>Location: {memberData.birthPlace || "Global"}</span>
                </span>
              </div>
            </div>

            {/* Quick Status Pill */}
            <div className="flex flex-col sm:flex-row lg:flex-col items-start lg:items-end gap-3 shrink-0">
              <div className="rounded-xl border border-emerald-500/30 bg-emerald-950/40 p-4 text-left lg:text-right">
                <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-400 flex items-center lg:justify-end gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                  <span>Subscription Active</span>
                </div>
                <div className="text-sm font-extrabold text-white mt-0.5">
                  {memberData.amountUsd || "$17.49/mo"} Locked In
                </div>
                <div className="text-[11px] text-slate-400 mt-1">
                  Next Delivery: <strong className="text-white">Sept 1, 2026</strong>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ── Navigation Tabs ─────────────────────────────────────────── */}
        <div className="flex flex-wrap items-center gap-2.5 border-b border-white/10 pb-4 overflow-x-auto">
          <button
            onClick={() => setActiveTab("today")}
            className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition whitespace-nowrap ${
              activeTab === "today"
                ? "bg-[#da1884] text-white shadow-lg"
                : "border border-white/10 bg-[#131620] text-slate-300 hover:bg-white/5 hover:text-white"
            }`}
          >
            <Zap className="h-4 w-4" />
            <span>Today&rsquo;s Energy &amp; Hora</span>
          </button>

          <button
            onClick={() => setActiveTab("monthly")}
            className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition whitespace-nowrap ${
              activeTab === "monthly"
                ? "bg-[#da1884] text-white shadow-lg"
                : "border border-white/10 bg-[#131620] text-slate-300 hover:bg-white/5 hover:text-white"
            }`}
          >
            <Calendar className="h-4 w-4" />
            <span>📅 Monthly Dossiers ({MONTHLY_DELIVERABLES.length})</span>
          </button>

          <button
            onClick={() => setActiveTab("weekly")}
            className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition whitespace-nowrap ${
              activeTab === "weekly"
                ? "bg-[#da1884] text-white shadow-lg"
                : "border border-white/10 bg-[#131620] text-slate-300 hover:bg-white/5 hover:text-white"
            }`}
          >
            <Clock className="h-4 w-4" />
            <span>⚡ Saturday Forecasts</span>
          </button>

          <button
            onClick={() => setActiveTab("emails")}
            className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition whitespace-nowrap ${
              activeTab === "emails"
                ? "bg-[#da1884] text-white shadow-lg"
                : "border border-white/10 bg-[#131620] text-slate-300 hover:bg-white/5 hover:text-white"
            }`}
          >
            <Mail className="h-4 w-4" />
            <span>📬 Email Vault ({EMAILS_ARCHIVE.length})</span>
          </button>

          <button
            onClick={() => setActiveTab("ask")}
            className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition whitespace-nowrap ${
              activeTab === "ask"
                ? "bg-[#da1884] text-white shadow-lg"
                : "border border-purple-500/40 bg-purple-950/20 text-purple-200 hover:bg-purple-900/30 hover:text-white"
            }`}
          >
            <MessageSquare className="h-4 w-4 text-[#ffeda8]" />
            <span>💬 Ask Nikita (Astrologer Q&amp;A)</span>
          </button>

          <button
            onClick={() => setActiveTab("billing")}
            className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition whitespace-nowrap ${
              activeTab === "billing"
                ? "bg-[#da1884] text-white shadow-lg"
                : "border border-white/10 bg-[#131620] text-slate-300 hover:bg-white/5 hover:text-white"
            }`}
          >
            <CreditCard className="h-4 w-4" />
            <span>💳 Subscription &amp; Billing</span>
          </button>
        </div>

        {/* ── TAB 1: TODAY'S ENERGY & LIVE HORA ────────────────────────── */}
        {activeTab === "today" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Live Active Hora */}
            <div className="rounded-2xl border border-white/10 bg-[#131620] p-6 shadow-xl space-y-4">
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <div className="flex items-center gap-2">
                  <Sun className="h-4 w-4 text-[#ffeda8]" />
                  <h3 className="text-sm font-extrabold uppercase tracking-wider text-white">
                    Current Planetary Hora
                  </h3>
                </div>
                <span className="rounded bg-emerald-500/20 px-2 py-0.5 text-[10px] font-bold text-emerald-300">
                  Live Timing
                </span>
              </div>

              <div className="p-4 rounded-xl bg-gradient-to-b from-[#1c1f2e] to-[#141724] border border-white/10 text-center">
                <div className="text-xs text-slate-400 font-medium">Active Window</div>
                <div className="text-xl sm:text-2xl font-extrabold text-[#ffeda8] mt-1">
                  Venus Hora · 10:09 AM – 11:13 AM
                </div>
                <div className="mt-2 text-xs font-bold text-[#da1884] uppercase tracking-wider">
                  ✦ Beneficial / Creative Harmony
                </div>
                <p className="mt-2 text-xs text-slate-300 leading-relaxed">
                  Ideal for collaborative outreach, relationship conversations, design reviews, and commercial alignment.
                </p>
              </div>

              <div className="text-xs text-slate-400 space-y-2 pt-2">
                <div className="flex justify-between border-b border-white/5 pb-1.5">
                  <span>Next Hora (11:13 AM):</span>
                  <span className="font-bold text-white">Mercury (Quick / Comms)</span>
                </div>
                <div className="flex justify-between">
                  <span>Location Calculation:</span>
                  <span className="font-mono text-slate-300">{memberData.birthPlace || "Local Sunrise"}</span>
                </div>
              </div>
            </div>

            {/* Today's Energy State */}
            <div className="rounded-2xl border border-white/10 bg-[#131620] p-6 shadow-xl space-y-4">
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <div className="flex items-center gap-2">
                  <Zap className="h-4 w-4 text-[#da1884]" />
                  <h3 className="text-sm font-extrabold uppercase tracking-wider text-white">
                    Energy State Today
                  </h3>
                </div>
                <span className="rounded bg-[#da1884]/20 px-2 py-0.5 text-[10px] font-bold text-[#ffeda8]">
                  Action Day
                </span>
              </div>

              <div>
                <h4 className="text-lg font-extrabold text-white">
                  Forward Focus &amp; Decisive Conversations
                </h4>
                <p className="mt-2 text-xs text-slate-300 leading-relaxed">
                  Your transits indicate low friction for initiating proposals and addressing pending decisions. Move decisively before 4:00 PM.
                </p>
              </div>

              <div className="rounded-lg bg-black/40 border border-white/5 p-3 text-xs space-y-1.5">
                <div className="text-emerald-400 font-bold">✓ Best for: Pitching, sending contracts, strategic calls</div>
                <div className="text-amber-400 font-bold">✕ Avoid: Unnecessary administrative delays, second-guessing</div>
              </div>
            </div>

            {/* Quick Chart Coordinates */}
            <div className="rounded-2xl border border-white/10 bg-[#131620] p-6 shadow-xl space-y-4">
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <div className="flex items-center gap-2">
                  <Compass className="h-4 w-4 text-purple-400" />
                  <h3 className="text-sm font-extrabold uppercase tracking-wider text-white">
                    My Natal Coordinates
                  </h3>
                </div>
                <span className="text-[10px] text-slate-400 font-mono">Calculated</span>
              </div>

              <div className="space-y-3 text-xs">
                <div className="flex items-center justify-between border-b border-white/5 pb-2">
                  <span className="text-slate-400">Date of Birth:</span>
                  <span className="font-bold text-white">{memberData.birthDate || "1994-06-15"}</span>
                </div>
                <div className="flex items-center justify-between border-b border-white/5 pb-2">
                  <span className="text-slate-400">Exact Time of Birth:</span>
                  <span className="font-bold text-white">{memberData.birthTime || "14:30"}</span>
                </div>
                <div className="flex items-center justify-between border-b border-white/5 pb-2">
                  <span className="text-slate-400">Time Source:</span>
                  <span className="text-[#ffeda8]">{memberData.timeSource || "Birth certificate"}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">Birth Location:</span>
                  <span className="font-bold text-white">{memberData.birthPlace || "Florence, Italy"}</span>
                </div>
              </div>

              <div className="pt-3 border-t border-white/10 text-center">
                <Link
                  to="/vedic-chart"
                  className="text-xs font-bold text-[#da1884] hover:underline flex items-center justify-center gap-1"
                >
                  <span>View Full Vedic Kundli Chart →</span>
                </Link>
              </div>
            </div>
          </div>
        )}

        {/* ── TAB 2: MONTHLY TIMING DOSSIERS ──────────────────────────── */}
        {activeTab === "monthly" && (
          <div className="space-y-6">
            {MONTHLY_DELIVERABLES.map((item) => (
              <div
                key={item.id}
                className="rounded-2xl border border-white/10 bg-[#131620] p-6 sm:p-8 shadow-xl space-y-6"
              >
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-white/10 pb-4">
                  <div>
                    <span className="text-[11px] font-extrabold uppercase tracking-widest text-[#da1884]">
                      MONTHLY DOSSIER
                    </span>
                    <h3 className="text-xl sm:text-2xl font-extrabold text-white mt-1">
                      {item.title}
                    </h3>
                  </div>
                  <span className="rounded-full bg-[#ffeda8]/10 border border-[#ffeda8]/30 px-3 py-1 text-xs font-bold text-[#ffeda8]">
                    {item.status}
                  </span>
                </div>

                <div>
                  <div className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Primary Transit Theme:
                  </div>
                  <div className="text-base font-extrabold text-[#ffeda8] mt-1">
                    {item.theme}
                  </div>
                  <p className="text-xs sm:text-sm text-slate-300 mt-2 leading-relaxed">
                    {item.summary}
                  </p>
                </div>

                {/* Favorable vs Caution Dates */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Favorable */}
                  <div className="rounded-xl border border-emerald-500/20 bg-emerald-950/20 p-4 space-y-3">
                    <div className="text-xs font-extrabold uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
                      <CheckCircle2 className="h-4 w-4" />
                      <span>Prime Favorable Windows (Green Light)</span>
                    </div>
                    <div className="space-y-2 text-xs">
                      {item.favorableDays.map((f, idx) => (
                        <div key={idx} className="bg-black/30 p-2.5 rounded-lg border border-white/5">
                          <div className="flex justify-between font-bold text-white">
                            <span>{f.date}</span>
                            <span className="text-[10px] bg-emerald-500/20 text-emerald-300 px-1.5 rounded">{f.tag}</span>
                          </div>
                          <p className="text-slate-300 mt-1">{f.desc}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Caution */}
                  <div className="rounded-xl border border-rose-500/20 bg-rose-950/20 p-4 space-y-3">
                    <div className="text-xs font-extrabold uppercase tracking-wider text-rose-400 flex items-center gap-1.5">
                      <AlertCircle className="h-4 w-4" />
                      <span>Caution &amp; Energy Protection Windows</span>
                    </div>
                    <div className="space-y-2 text-xs">
                      {item.cautionDays.map((c, idx) => (
                        <div key={idx} className="bg-black/30 p-2.5 rounded-lg border border-white/5">
                          <div className="flex justify-between font-bold text-white">
                            <span>{c.date}</span>
                            <span className="text-[10px] bg-rose-500/20 text-rose-300 px-1.5 rounded">{c.tag}</span>
                          </div>
                          <p className="text-slate-300 mt-1">{c.desc}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-4 border-t border-white/10 text-xs text-slate-400">
                  <span>Calculated personally by Nikita for {memberData.name}</span>
                  <span className="font-bold text-slate-300">September 1 Delivery</span>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* ── TAB 3: SATURDAY WEEKLY FORECASTS ────────────────────────── */}
        {activeTab === "weekly" && (
          <div className="space-y-6">
            {WEEKLY_FORECASTS.map((w) => (
              <div
                key={w.id}
                className="rounded-2xl border border-white/10 bg-[#131620] p-6 sm:p-8 shadow-xl space-y-6"
              >
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-white/10 pb-4">
                  <div>
                    <span className="text-[11px] font-extrabold uppercase tracking-widest text-[#da1884]">
                      WEEKLY SATURDAY BRIEF
                    </span>
                    <h3 className="text-xl sm:text-2xl font-extrabold text-white mt-1">
                      {w.headline}
                    </h3>
                    <div className="text-xs text-slate-400 mt-0.5">{w.dates}</div>
                  </div>
                  <span className={`rounded-full border px-3 py-1 text-xs font-bold ${w.badgeColor}`}>
                    {w.energyState}
                  </span>
                </div>

                <p className="text-sm text-slate-300 leading-relaxed bg-white/5 p-4 rounded-xl border border-white/5">
                  &ldquo;{w.reading}&rdquo;
                </p>

                {/* 7-Day Matrix */}
                <div>
                  <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-400 mb-3">
                    7-Day Energy Breakdown &amp; Action States
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                    {w.days.map((d, i) => (
                      <div
                        key={i}
                        className={`rounded-xl p-3.5 text-xs border ${
                          d.type === "action"
                            ? "bg-[#da1884]/15 border-[#da1884]/40"
                            : d.type === "rest"
                            ? "bg-purple-950/20 border-purple-500/20"
                            : "bg-black/30 border-white/10"
                        }`}
                      >
                        <div className="font-extrabold text-white">{d.day}</div>
                        <div className="mt-1 font-bold text-[11px] text-[#ffeda8]">{d.state}</div>
                        <p className="mt-1 text-[11px] text-slate-300 leading-snug">{d.tip}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* ── TAB 4: EMAIL & REPORT VAULT ────────────────────────────── */}
        {activeTab === "emails" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* List of Emails */}
            <div className="space-y-3">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-400 mb-2">
                All Communications ({EMAILS_ARCHIVE.length})
              </h3>
              {EMAILS_ARCHIVE.map((em) => (
                <div
                  key={em.id}
                  onClick={() => setSelectedEmail(em)}
                  className={`rounded-xl border p-4 cursor-pointer transition ${
                    selectedEmail?.id === em.id
                      ? "border-[#da1884] bg-[#da1884]/10 shadow-md"
                      : "border-white/10 bg-[#131620] hover:border-white/20"
                  }`}
                >
                  <div className="text-[10px] text-slate-400">{em.date}</div>
                  <div className="text-xs font-extrabold text-white mt-1 line-clamp-1">{em.subject}</div>
                  <p className="text-[11px] text-slate-400 mt-1 line-clamp-2">{em.snippet}</p>
                </div>
              ))}
            </div>

            {/* Email Body Viewer */}
            <div className="lg:col-span-2 rounded-2xl border border-white/10 bg-[#131620] p-6 sm:p-8 shadow-xl">
              {selectedEmail || EMAILS_ARCHIVE[0] ? (
                (() => {
                  const em = selectedEmail || EMAILS_ARCHIVE[0];
                  return (
                    <div className="space-y-4">
                      <div className="border-b border-white/10 pb-4">
                        <div className="text-xs text-slate-400">{em.date}</div>
                        <h3 className="text-lg font-extrabold text-white mt-1">{em.subject}</h3>
                        <div className="text-xs text-[#ffeda8] mt-1">From: {em.from}</div>
                      </div>
                      <div className="text-xs sm:text-sm text-slate-200 whitespace-pre-line leading-relaxed font-sans">
                        {em.body}
                      </div>
                    </div>
                  );
                })()
              ) : (
                <div className="text-center py-12 text-slate-400 text-xs">
                  Select an email to view full content
                </div>
              )}
            </div>
          </div>
        )}

        {/* ── TAB 5: ASK NIKITA (ASTROLOGER Q&A) ────────────────────────── */}
        {activeTab === "ask" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Form */}
            <div className="lg:col-span-2 rounded-2xl border border-purple-500/30 bg-[#131620] p-6 sm:p-8 shadow-xl space-y-5">
              <div className="border-b border-white/10 pb-4">
                <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#da1884]">
                  <span>PERSONAL ASTROLOGER ACCESS</span>
                  <span>·</span>
                  <span className="text-[#ffeda8]">3 Questions / Month</span>
                </div>
                <h3 className="text-xl sm:text-2xl font-extrabold text-white mt-1">
                  Ask Nikita a Focused Timing Question
                </h3>
                <p className="text-xs text-slate-300 mt-1">
                  For major decisions, career contracts, negotiations, or relocation dates. Nikita analyzes your chart degrees directly.
                </p>
              </div>

              {askSuccess && (
                <div className="rounded-xl border border-emerald-500/40 bg-emerald-950/40 p-4 text-xs text-emerald-300 font-bold flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                  <span>Your question has been sent to Nikita! You will receive a written reading shortly.</span>
                </div>
              )}

              <form onSubmit={handleAskSubmit} className="space-y-4">
                <div>
                  <label className="text-xs font-bold text-slate-300 block mb-1">
                    Question Focus Area
                  </label>
                  <select
                    value={questionFocus}
                    onChange={(e) => setQuestionFocus(e.target.value)}
                    className="w-full rounded-lg bg-black/60 border border-white/15 px-3.5 py-2.5 text-xs text-white focus:border-[#da1884] focus:outline-hidden"
                  >
                    <option value="Career & Launch Timing">Career &amp; Launch Timing</option>
                    <option value="Financial Moves & Contracts">Financial Moves &amp; Contracts</option>
                    <option value="Relationship & Communication Window">Relationship &amp; Communication Window</option>
                    <option value="Relocation & Travel Dates">Relocation &amp; Travel Dates</option>
                    <option value="General Transit Timing">General Transit Timing</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-300 block mb-1">
                    Your Specific Question for Nikita
                  </label>
                  <textarea
                    rows={4}
                    required
                    placeholder="e.g. I have a contract offer coming in early next week. What is the most favorable day for me to respond and counter-offer?"
                    value={questionText}
                    onChange={(e) => setQuestionText(e.target.value)}
                    className="w-full rounded-lg bg-black/60 border border-white/15 p-3.5 text-xs text-white focus:border-[#da1884] focus:outline-hidden resize-y"
                  />
                </div>

                <button
                  type="submit"
                  disabled={asking}
                  className="rounded-xl bg-[#da1884] px-5 py-3 text-xs font-extrabold text-white hover:bg-[#f04e8a] transition shadow-md flex items-center gap-2"
                >
                  <Send className="h-3.5 w-3.5" />
                  <span>{asking ? "Sending to Nikita..." : "Submit Question to Nikita →"}</span>
                </button>
              </form>
            </div>

            {/* Question History */}
            <div className="space-y-4">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
                Question History ({submittedQuestions.length})
              </h3>
              {submittedQuestions.map((q) => (
                <div key={q.id} className="rounded-xl border border-white/10 bg-[#131620] p-4 text-xs space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] bg-purple-500/20 text-purple-300 px-2 py-0.5 rounded font-bold">
                      {q.focus}
                    </span>
                    <span className="text-[10px] text-emerald-400 font-bold">{q.status}</span>
                  </div>
                  <div className="font-bold text-white">&ldquo;{q.question}&rdquo;</div>
                  {q.answer && (
                    <div className="mt-2 pt-2 border-t border-white/10 bg-white/5 p-2.5 rounded text-slate-200 italic">
                      <span className="font-bold text-[#ffeda8] not-italic block text-[10px] mb-1">
                        Nikita&rsquo;s Written Answer:
                      </span>
                      {q.answer}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── TAB 6: SUBSCRIPTION & BILLING (DODO PORTAL) ─────────────── */}
        {activeTab === "billing" && (
          <div className="max-w-2xl mx-auto rounded-2xl border border-white/10 bg-[#131620] p-6 sm:p-8 shadow-xl space-y-6">
            <div className="border-b border-white/10 pb-4">
              <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#da1884]">
                <span>BILLING &amp; MEMBERSHIP CONTROLS</span>
              </div>
              <h3 className="text-xl sm:text-2xl font-extrabold text-white mt-1">
                Manage Subscription &amp; Invoices
              </h3>
              <p className="text-xs text-slate-300 mt-1">
                Powered by <strong>Dodo Payments</strong>. You can update your payment method, download invoices, or cancel anytime with 1 click.
              </p>
            </div>

            {/* Plan Details Card */}
            <div className="rounded-xl border border-white/10 bg-black/40 p-5 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-sm font-extrabold text-white">{memberData.tierName || "Personal Weekly"}</div>
                  <div className="text-xs text-emerald-400 font-bold">30% Founding Discount Locked In</div>
                </div>
                <div className="text-right">
                  <div className="text-lg font-extrabold text-[#ffeda8]">{memberData.amountUsd || "$17.49/mo"}</div>
                  <div className="text-[10px] text-slate-400">Billed monthly</div>
                </div>
              </div>

              <div className="pt-3 border-t border-white/10 text-xs text-slate-400 flex justify-between">
                <span>Payment Account Email:</span>
                <span className="font-mono text-white">{memberData.email}</span>
              </div>
            </div>

            {/* 1-Click Action Buttons */}
            <div className="space-y-3">
              <a
                href="https://customer.dodopayments.com"
                target="_blank"
                rel="noreferrer"
                className="w-full flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3.5 text-xs font-extrabold text-white hover:bg-emerald-500 transition shadow-md"
              >
                <CreditCard className="h-4 w-4" />
                <span>Open Dodo Customer Portal (Manage Card &amp; Invoices)</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>

              <div className="p-4 rounded-xl border border-rose-500/20 bg-rose-950/20 text-xs space-y-2">
                <div className="font-bold text-rose-300">Need to cancel or pause?</div>
                <p className="text-slate-300 text-[11px] leading-relaxed">
                  You can cancel your recurring subscription at any moment via the Dodo portal link above or the button below. Your guidance will remain active until the end of your 30-day billing cycle.
                </p>
                <a
                  href="https://customer.dodopayments.com"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-block text-[11px] font-bold text-rose-400 hover:underline"
                >
                  Cancel Subscription via Dodo Portal →
                </a>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
