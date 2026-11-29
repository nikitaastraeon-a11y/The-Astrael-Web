import { useState, useEffect, useMemo } from "react";
import { Link } from "react-router-dom";
import {
  Sparkles,
  Compass,
  Heart,
  Moon,
  Sun,
  Star,
  Layers,
  ShoppingBag,
  Mail,
  Shield,
  User,
  Copy,
  Check,
  ExternalLink,
  QrCode,
  Lock,
  ArrowRight,
  Flame,
  Search,
  Users,
  Award,
  Calendar,
  MapPin,
  Clock,
  PhoneCall,
  Download,
  Filter,
  Plus,
  Trash2,
} from "lucide-react";
import { CLIENTS_DATABASE, ETSY_LISTINGS, ClientRecord, EtsyListing } from "@/data/clientsDatabase";
import { DODO_TIERS, getCustomDodoLinks, saveCustomDodoLinks } from "@/lib/dodo";

interface ToolItem {
  name: string;
  path: string;
  category: "vedic" | "art" | "commerce" | "admin";
  badge?: string;
  badgeColor?: string;
  description: string;
  icon: any;
}

const ALL_TOOLS: ToolItem[] = [
  {
    name: "Human Design Chart Generator",
    path: "/human-design",
    category: "vedic",
    badge: "New Silhouette Studio",
    badgeColor: "bg-emerald-500 text-slate-950 font-bold",
    description: "Generate bespoke Human Design BodyGraphs on stylized human silhouette with vibrant anatomical color blocks & on-hover wisdom.",
    icon: Sparkles,
  },
  {
    name: "Birth Time Rectification (BTR)",
    path: "/rectification",
    category: "vedic",
    badge: "New Pro Tool",
    badgeColor: "bg-sky-500 text-slate-950 font-bold",
    description: "Reverse-engineer and pinpoint exact birth time to the second using life milestones and solar arc triggers.",
    icon: Clock,
  },
  {
    name: "Kundli Chart Generator",
    path: "/vedic-chart",
    category: "vedic",
    badge: "Core Engine",
    badgeColor: "bg-[#da1884] text-white",
    description: "Generate full Vedic Kundli, planetary degrees, house positions, and dasha cycles.",
    icon: Compass,
  },
  {
    name: "Transits & Planetary Sky",
    path: "/transits",
    category: "vedic",
    badge: "Live Engine",
    badgeColor: "bg-[#ffeda8] text-[#111111]",
    description: "Live planetary transits calculated against active ephemeris data.",
    icon: Sun,
  },
  {
    name: "Live Sky Now",
    path: "/sky-now",
    category: "vedic",
    description: "Real-time celestial positions and horizon viewing for any location.",
    icon: Star,
  },
  {
    name: "AstroCartography Map",
    path: "/astrocartography",
    category: "vedic",
    badge: "Global Lines",
    badgeColor: "bg-[#da1884]/20 text-[#da1884]",
    description: "Planetary relocation lines across the world map for career, love, and living.",
    icon: Compass,
  },
  {
    name: "Moon Phase Calendar",
    path: "/moon-calendar",
    category: "vedic",
    description: "Lunar cycles, tithis, waxing/waning moon illumination dates.",
    icon: Moon,
  },
  {
    name: "Star Universe",
    path: "/star-universe",
    category: "vedic",
    description: "Interactive 3D constellation & star viewer.",
    icon: Sparkles,
  },

  // Art & Posters
  {
    name: "Synastry Studio (Compatibility Art)",
    path: "/synastry",
    category: "art",
    badge: "Popular Art",
    badgeColor: "bg-[#da1884] text-white",
    description: "Couples synastry chart art and celestial connection poster generator.",
    icon: Heart,
  },
  {
    name: "Birth Sky Star Map",
    path: "/birth-sky",
    category: "art",
    badge: "Custom Poster",
    badgeColor: "bg-[#ffeda8] text-[#111111]",
    description: "High-resolution star sky art calculated for exact birth date, time, and coordinates.",
    icon: Star,
  },
  {
    name: "Family Sky Multi-Chart",
    path: "/family-sky",
    category: "art",
    description: "Multi-person aligned star charts for families and milestones.",
    icon: Layers,
  },
  {
    name: "First Sky (Baby / Milestone)",
    path: "/first-sky",
    category: "art",
    description: "Minimalist first sky art poster for newborns and milestone moments.",
    icon: Sparkles,
  },
  {
    name: "Our Story Couple Poster",
    path: "/our-story",
    category: "art",
    description: "Relationship timeline and anniversary star sky artwork.",
    icon: Heart,
  },
  {
    name: "Aura Studio & Generator",
    path: "/aura",
    category: "art",
    badge: "Color Energy",
    badgeColor: "bg-[#da1884]/20 text-[#da1884]",
    description: "Personalized aura gradient generator calculated from birth planetary alignments.",
    icon: Flame,
  },
  {
    name: "Zodiac Art Poster",
    path: "/zodiac-poster",
    category: "art",
    description: "Custom typographical & astrological zodiac sign posters.",
    icon: Star,
  },
  {
    name: "Astro Poster Exporter",
    path: "/astro-poster",
    category: "art",
    description: "Print-ready high-res PDF and raster poster export engine.",
    icon: Layers,
  },

  // Commerce & Client Links
  {
    name: "Personal Astrology Membership (Live Checkout)",
    path: "/join",
    category: "commerce",
    badge: "Dodo Payments",
    badgeColor: "bg-emerald-600 text-white",
    description: "Live membership checkout page with birth chart capture & Dodo Payments ($8.39, $17.49, $27.99).",
    icon: ShoppingBag,
  },
  {
    name: "Personal Astrology Membership Waitlist",
    path: "/membership",
    category: "commerce",
    badge: "Waitlist",
    badgeColor: "bg-[#da1884] text-white",
    description: "The founding member waitlist page with 40-member cap & September 26 countdown for October cohort.",
    icon: Star,
  },
  {
    name: "Membership Onboarding Confirmation",
    path: "/membership/thank-you",
    category: "commerce",
    badge: "Success Page",
    badgeColor: "bg-purple-600 text-white",
    description: "Celebratory welcome & onboarding schedule page for paid members.",
    icon: Award,
  },
  {
    name: "The Blueprint Checkout Page",
    path: "/reading/blueprint",
    category: "commerce",
    badge: "$27 / ₹2,200",
    badgeColor: "bg-[#ffeda8] text-[#111111]",
    description: "Standalone high-converting sales & checkout page for one-time reading reports.",
    icon: ShoppingBag,
  },
  {
    name: "Reading Confirmation / Thank You",
    path: "/reading/thank-you",
    category: "commerce",
    description: "Client post-payment confirmation and intake detail view.",
    icon: Check,
  },
  {
    name: "Astraeon Art Shop",
    path: "/shop",
    category: "commerce",
    description: "Main print and physical art catalog.",
    icon: ShoppingBag,
  },

  // Admin & Publishing
  {
    name: "Newsletter Creator & Publisher",
    path: "/admin/newsletter",
    category: "admin",
    badge: "Publisher",
    badgeColor: "bg-[#da1884] text-white",
    description: "Compose, preview, and format weekly astrology emails and digests.",
    icon: Mail,
  },
  {
    name: "Admin Control Dashboard",
    path: "/admin",
    category: "admin",
    badge: "Restricted",
    badgeColor: "bg-red-500/20 text-red-400",
    description: "System administration, orders overview, and client management.",
    icon: Shield,
  },
  {
    name: "Client / User Dashboard",
    path: "/dashboard",
    category: "admin",
    description: "User portal for viewing past charts and purchased readings.",
    icon: User,
  },
];

export default function JustForNikita() {
  const [activeMainTab, setActiveMainTab] = useState<"tools" | "etsy" | "clients" | "waitlist">("clients");
  const [toolFilter, setToolFilter] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [clientSearch, setClientSearch] = useState("");
  const [clientTierFilter, setClientTierFilter] = useState<
    "all" | "VIP" | "Repeat" | "Single" | "hasEmail" | "noEmail"
  >("all");
  const [selectedClient, setSelectedClient] = useState<ClientRecord | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Custom added clients via UI (stored in localStorage)
  const [customClients, setCustomClients] = useState<ClientRecord[]>([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newClientName, setNewClientName] = useState("");
  const [newClientEmail, setNewClientEmail] = useState("");
  const [newClientReports, setNewClientReports] = useState("The Blueprint");
  const [newClientDob, setNewClientDob] = useState("");
  const [newClientTob, setNewClientTob] = useState("");
  const [newClientPob, setNewClientPob] = useState("");
  const [newClientNotes, setNewClientNotes] = useState("");

  const [waitlistEntries, setWaitlistEntries] = useState<any[]>([]);
  const [membershipOrders, setMembershipOrders] = useState<any[]>([]);
  const [dodoLinks, setDodoLinks] = useState<Record<string, string>>({
    monthly: DODO_TIERS.monthly.defaultCheckoutUrl,
    weekly: DODO_TIERS.weekly.defaultCheckoutUrl,
    astrologer: DODO_TIERS.astrologer.defaultCheckoutUrl,
  });
  const [dodoSaved, setDodoSaved] = useState(false);

  useEffect(() => {
    try {
      const stored = localStorage.getItem("astraeon_custom_clients");
      if (stored) {
        setCustomClients(JSON.parse(stored));
      }
      const wl = localStorage.getItem("astraeon_waitlist_entries");
      if (wl) {
        setWaitlistEntries(JSON.parse(wl));
      }
      const orders = localStorage.getItem("astraeon_membership_orders");
      if (orders) {
        setMembershipOrders(JSON.parse(orders));
      }
      const savedDodo = getCustomDodoLinks();
      if (savedDodo && Object.keys(savedDodo).length > 0) {
        setDodoLinks((prev) => ({ ...prev, ...savedDodo }));
      }
    } catch {
      // fallback
    }

    const interval = setInterval(() => {
      try {
        const wl = localStorage.getItem("astraeon_waitlist_entries");
        if (wl) {
          setWaitlistEntries(JSON.parse(wl));
        }
        const orders = localStorage.getItem("astraeon_membership_orders");
        if (orders) {
          setMembershipOrders(JSON.parse(orders));
        }
      } catch {
        // safe
      }
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  const handleSaveDodo = (e: React.FormEvent) => {
    e.preventDefault();
    saveCustomDodoLinks(dodoLinks);
    setDodoSaved(true);
    setTimeout(() => setDodoSaved(false), 2500);
  };

  const allClientsList: ClientRecord[] = [...customClients, ...CLIENTS_DATABASE];

  const copyToClipboard = (text: string, keyId: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(keyId);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const allUniqueEmails = useMemo(() => {
    const rawEmails: string[] = [];
    allClientsList.forEach((c) => {
      if (c.email) {
        c.email.split(",").forEach((e) => {
          const clean = e.trim().toLowerCase();
          if (clean && clean.includes("@") && !clean.includes("privaterelay") && !rawEmails.includes(clean)) {
            rawEmails.push(clean);
          }
        });
      }
    });
    return rawEmails;
  }, [allClientsList]);

  const handleCopyAllEmails = () => {
    const bccString = allUniqueEmails.join(", ");
    copyToClipboard(bccString, "all-emails-bcc");
  };

  const handleAddClient = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newClientName.trim()) return;

    const repList = newClientReports.split(",").map((r) => r.trim()).filter(Boolean);
    const newRecord: ClientRecord = {
      id: `custom-${Date.now()}`,
      name: newClientName.trim(),
      email: newClientEmail.trim() || undefined,
      totalReports: repList.length || 1,
      reportsList: repList.length > 0 ? repList : ["The Blueprint"],
      categories: "Personal Astrology Reading",
      dob: newClientDob.trim() || undefined,
      tob: newClientTob.trim() || undefined,
      pob: newClientPob.trim() || undefined,
      status: repList.length >= 3 ? "VIP" : repList.length === 2 ? "Repeat" : "Single",
      notes: newClientNotes.trim() || undefined,
    };

    const updated = [newRecord, ...customClients];
    setCustomClients(updated);
    try {
      localStorage.setItem("astraeon_custom_clients", JSON.stringify(updated));
    } catch {
      // safe
    }

    // Reset form
    setNewClientName("");
    setNewClientEmail("");
    setNewClientReports("The Blueprint");
    setNewClientDob("");
    setNewClientTob("");
    setNewClientPob("");
    setNewClientNotes("");
    setShowAddModal(false);
  };

  const handleDownloadCsv = () => {
    const headers = [
      "Client ID",
      "Full Name",
      "Email Address",
      "Total Reports Purchased",
      "Reports List",
      "Date of Birth",
      "Time of Birth",
      "Place of Birth",
      "Status Tier",
      "Partner Name",
      "Notes & Questions",
    ];

    const rows = allClientsList.map((c) => [
      `"${c.id}"`,
      `"${c.name.replace(/"/g, '""')}"`,
      `"${(c.email || "").replace(/"/g, '""')}"`,
      c.totalReports,
      `"${c.reportsList.join(" | ").replace(/"/g, '""')}"`,
      `"${(c.dob || "").replace(/"/g, '""')}"`,
      `"${(c.tob || "").replace(/"/g, '""')}"`,
      `"${(c.pob || "").replace(/"/g, '""')}"`,
      `"${c.status}"`,
      `"${(c.partner || "").replace(/"/g, '""')}"`,
      `"${(c.notes || "").replace(/"/g, '""')}"`,
    ]);

    const csvContent = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `Astraeon_Clients_Database_${new Date().toISOString().split("T")[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleDownloadWaitlistCsv = () => {
    const headers = ["Name", "Email", "Selected Tier", "Note / Questions", "Submitted At"];
    const rows = waitlistEntries.map((w) => [
      `"${(w.firstName || w.name || "").replace(/"/g, '""')}"`,
      `"${(w.email || "").replace(/"/g, '""')}"`,
      `"${(w.selectedTier || "Tier 1").replace(/"/g, '""')}"`,
      `"${(w.note || "").replace(/"/g, '""')}"`,
      `"${w.submittedAt || ""}"`,
    ]);
    const csvContent = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `Astraeon_Waitlist_Signups_${new Date().toISOString().split("T")[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleAddTestWaitlist = () => {
    const testEntry = {
      firstName: "Sarah (VIP Test)",
      email: "sarah.test@example.com",
      selectedTier: "Tier 2: Comprehensive Guidance ($29/mo)",
      note: "Looking forward to weekly transit updates for my career!",
      submittedAt: new Date().toISOString(),
    };
    const updated = [testEntry, ...waitlistEntries];
    setWaitlistEntries(updated);
    try {
      localStorage.setItem("astraeon_waitlist_entries", JSON.stringify(updated));
    } catch {
      // safe
    }
  };

  const handleClearWaitlist = () => {
    if (confirm("Clear local test waitlist entries on this device? (Does not affect Formspree)")) {
      setWaitlistEntries([]);
      try {
        localStorage.removeItem("astraeon_waitlist_entries");
      } catch {
        // safe
      }
    }
  };

  const filteredTools = ALL_TOOLS.filter((tool) => {
    const matchesFilter = toolFilter === "all" || tool.category === toolFilter;
    const matchesSearch =
      tool.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      tool.path.toLowerCase().includes(searchQuery.toLowerCase()) ||
      tool.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const filteredClients = allClientsList.filter((c) => {
    const matchesTier =
      clientTierFilter === "all"
        ? true
        : clientTierFilter === "hasEmail"
        ? Boolean(c.email && c.email.length > 0)
        : clientTierFilter === "noEmail"
        ? !c.email || c.email.trim().length === 0
        : c.status === clientTierFilter;

    const q = clientSearch.toLowerCase();
    const matchesQuery =
      c.name.toLowerCase().includes(q) ||
      (c.email && c.email.toLowerCase().includes(q)) ||
      (c.pob && c.pob.toLowerCase().includes(q)) ||
      c.reportsList.some((r) => r.toLowerCase().includes(q));

    return matchesTier && matchesQuery;
  });

  const totalClientsCount = allClientsList.length;
  const totalReportsCount = allClientsList.reduce((acc, c) => acc + c.totalReports, 0);
  const totalVIPs = allClientsList.filter((c) => c.status === "VIP").length;
  const totalRepeats = allClientsList.filter((c) => c.status === "Repeat").length;
  const totalWithEmail = allClientsList.filter((c) => Boolean(c.email && c.email.trim().length > 0)).length;
  const totalWithoutEmail = allClientsList.filter((c) => !c.email || c.email.trim().length === 0).length;

  return (
    <div className="min-h-screen bg-[#0d0f14] text-slate-100 antialiased selection:bg-[#da1884]/30 selection:text-[#ffeda8]">
      {/* ── Top Header ───────────────────────────────────────────── */}
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#0d0f14]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 sm:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#da1884]/40 bg-[#da1884]/15 text-[#da1884]">
              <Lock className="h-4 w-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-extrabold tracking-tight uppercase text-white">
                  JUST FOR NIKITA
                </span>
                <span className="rounded bg-[#da1884] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
                  Master Hub
                </span>
              </div>
              <p className="text-[11px] text-slate-400">All tools, Etsy listings & {totalClientsCount} clients database</p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <Link
              to="/membership"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#da1884] px-3 py-1.5 text-xs font-bold text-white transition hover:bg-[#f04e8a]"
            >
              Waitlist Page →
            </Link>
            <Link
              to="/"
              className="hidden sm:inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-semibold text-slate-300 hover:bg-white/10 hover:text-white"
            >
              Public Site
            </Link>
          </div>
        </div>
      </header>

      {/* ── Main Container ───────────────────────────────────────── */}
      <main className="mx-auto max-w-7xl px-5 py-8 sm:px-8">
        {/* KPI & Quick Payee Info Card */}
        <div className="mb-8 rounded-2xl border border-[#ffeda8]/30 bg-gradient-to-r from-[#1a1424] via-[#151722] to-[#12141c] p-6 shadow-xl relative overflow-hidden">
          <div className="absolute right-0 top-0 translate-x-10 -translate-y-10 h-48 w-48 rounded-full bg-[#da1884]/10 blur-3xl" />
          
          <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 relative z-10">
            <div>
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#ffeda8]">
                <QrCode className="h-4 w-4 text-[#ffeda8]" />
                <span>Nikita&rsquo;s Direct Payment & Payee Info</span>
              </div>
              <h2 className="mt-2 text-xl sm:text-2xl font-extrabold text-white">
                Payee: Nikita Gupta
              </h2>
              <div className="mt-2 flex flex-wrap items-center gap-2.5 text-xs text-slate-300">
                <span className="font-mono bg-black/40 border border-white/10 px-2.5 py-1 rounded text-[#ffeda8]">
                  UPI ID: gnikita432-2@okhdfcbank
                </span>
                <span className="font-mono bg-black/40 border border-white/10 px-2.5 py-1 rounded text-slate-300">
                  Standard Blueprint: ₹2,200 / $27
                </span>
                <span className="font-mono bg-black/40 border border-[#da1884]/40 px-2.5 py-1 rounded text-[#da1884]">
                  Membership Founding: $17.49/mo
                </span>
              </div>
            </div>

            {/* Quick Metrics */}
            <div className="flex flex-wrap items-center gap-3">
              <div className="rounded-xl border border-white/10 bg-black/40 px-3.5 py-2 text-center">
                <div className="text-lg font-extrabold text-[#da1884]">{totalClientsCount}</div>
                <div className="text-[10px] uppercase font-bold text-slate-400">Total Clients</div>
              </div>
              <div className="rounded-xl border border-white/10 bg-black/40 px-3.5 py-2 text-center">
                <div className="text-lg font-extrabold text-[#ffeda8]">{totalReportsCount}</div>
                <div className="text-[10px] uppercase font-bold text-slate-400">Reports Built</div>
              </div>
              <div className="rounded-xl border border-white/10 bg-black/40 px-3.5 py-2 text-center">
                <div className="text-lg font-extrabold text-emerald-400">{totalVIPs} VIP</div>
                <div className="text-[10px] uppercase font-bold text-slate-400">3+ Reports</div>
              </div>
            </div>
          </div>
        </div>

        {/* ── Main Navigation Tabs ──────────────────────────────────── */}
        <div className="mb-8 flex flex-wrap items-center gap-3 border-b border-white/10 pb-4">
          <button
            onClick={() => setActiveMainTab("tools")}
            className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition ${
              activeMainTab === "tools"
                ? "bg-[#da1884] text-white shadow-lg"
                : "border border-white/10 bg-[#131620] text-slate-300 hover:bg-white/5 hover:text-white"
            }`}
          >
            <Compass className="h-4 w-4" />
            <span>🎛️ App Tools & Studios ({ALL_TOOLS.length})</span>
          </button>

          <button
            onClick={() => setActiveMainTab("etsy")}
            className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition ${
              activeMainTab === "etsy"
                ? "bg-[#da1884] text-white shadow-lg"
                : "border border-white/10 bg-[#131620] text-slate-300 hover:bg-white/5 hover:text-white"
            }`}
          >
            <ShoppingBag className="h-4 w-4" />
            <span>🛍️ Etsy Listings & Shop ({ETSY_LISTINGS.length})</span>
          </button>

          <button
            onClick={() => setActiveMainTab("clients")}
            className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition ${
              activeMainTab === "clients"
                ? "bg-[#da1884] text-white shadow-lg"
                : "border border-white/10 bg-[#131620] text-slate-300 hover:bg-white/5 hover:text-white"
            }`}
          >
            <Users className="h-4 w-4" />
            <span>👥 Client Database ({totalClientsCount})</span>
          </button>

          <button
            onClick={() => setActiveMainTab("waitlist")}
            className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition ${
              activeMainTab === "waitlist"
                ? "bg-[#da1884] text-white shadow-lg"
                : "border border-[#da1884]/40 bg-[#da1884]/10 text-pink-300 hover:bg-[#da1884]/20 hover:text-white"
            }`}
          >
            <span className="h-2 w-2 rounded-full bg-[#da1884] animate-ping" />
            <span>⚡ Live Waitlist Signups ({waitlistEntries.length})</span>
          </button>
        </div>

        {/* ───────────────────────────────────────────────────────────── */}
        {/* TAB 1: APP TOOLS & STUDIOS */}
        {/* ───────────────────────────────────────────────────────────── */}
        {activeMainTab === "tools" && (
          <div>
            {/* Filter and Search Bar */}
            <div className="mb-6 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
                <button
                  onClick={() => setToolFilter("all")}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                    toolFilter === "all"
                      ? "bg-white text-[#0d0f14]"
                      : "border border-white/10 bg-white/5 text-slate-400 hover:text-white"
                  }`}
                >
                  All ({ALL_TOOLS.length})
                </button>
                <button
                  onClick={() => setToolFilter("vedic")}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                    toolFilter === "vedic"
                      ? "bg-[#da1884] text-white"
                      : "border border-white/10 bg-white/5 text-slate-400 hover:text-white"
                  }`}
                >
                  🪐 Vedic & Kundli
                </button>
                <button
                  onClick={() => setToolFilter("art")}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                    toolFilter === "art"
                      ? "bg-[#ffeda8] text-[#111111]"
                      : "border border-white/10 bg-white/5 text-slate-400 hover:text-white"
                  }`}
                >
                  🎨 Synastry & Art
                </button>
                <button
                  onClick={() => setToolFilter("commerce")}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                    toolFilter === "commerce"
                      ? "bg-[#da1884] text-white"
                      : "border border-white/10 bg-white/5 text-slate-400 hover:text-white"
                  }`}
                >
                  💳 Checkout & Sales
                </button>
                <button
                  onClick={() => setToolFilter("admin")}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                    toolFilter === "admin"
                      ? "bg-white text-[#0d0f14]"
                      : "border border-white/10 bg-white/5 text-slate-400 hover:text-white"
                  }`}
                >
                  🛠️ Admin & Publisher
                </button>
              </div>

              <div className="relative w-full sm:w-64">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-500" />
                <input
                  type="text"
                  placeholder="Search tools & links..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-white/5 pl-9 pr-3 py-1.5 text-xs text-white placeholder-slate-500 focus:border-[#da1884] focus:outline-none"
                />
              </div>
            </div>

            {/* Tool Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredTools.map((tool, i) => {
                const Icon = tool.icon;
                const isCopied = copiedKey === `tool-${tool.path}`;

                return (
                  <div
                    key={i}
                    className="group flex flex-col justify-between rounded-2xl border border-white/10 bg-[#131620] p-5 shadow-lg transition hover:border-[#da1884]/60 hover:bg-[#161a26]"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2 mb-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-white group-hover:border-[#da1884]/40 group-hover:text-[#da1884] transition">
                          <Icon className="h-5 w-5" />
                        </div>
                        {tool.badge ? (
                          <span
                            className={`rounded px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                              tool.badgeColor || "bg-white/10 text-white"
                            }`}
                          >
                            {tool.badge}
                          </span>
                        ) : null}
                      </div>

                      <h3 className="text-base font-extrabold text-white group-hover:text-[#ffeda8] transition">
                        {tool.name}
                      </h3>

                      <div className="mt-1 font-mono text-[11px] text-slate-400 bg-black/40 px-2 py-0.5 rounded inline-block border border-white/5">
                        {tool.path}
                      </div>

                      <p className="mt-3 text-xs leading-relaxed text-slate-400">
                        {tool.description}
                      </p>
                    </div>

                    <div className="mt-5 pt-4 border-t border-white/5 flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          copyToClipboard(window.location.origin + tool.path, `tool-${tool.path}`)
                        }
                        className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 text-[11px] font-semibold text-slate-300 hover:bg-white/10 hover:text-white transition"
                      >
                        {isCopied ? (
                          <>
                            <Check className="h-3.5 w-3.5 text-emerald-400" />
                            <span className="text-emerald-400">Copied!</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" />
                            <span>Copy Link</span>
                          </>
                        )}
                      </button>

                      <Link
                        to={tool.path}
                        className="inline-flex items-center gap-1 text-xs font-bold text-[#da1884] hover:text-[#f04e8a] transition"
                      >
                        <span>Launch</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ───────────────────────────────────────────────────────────── */}
        {/* TAB 2: ETSY LISTINGS & SHOP */}
        {/* ───────────────────────────────────────────────────────────── */}
        {activeMainTab === "etsy" && (
          <div>
            <div className="mb-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <h3 className="text-lg font-extrabold text-white flex items-center gap-2">
                  <span>🛍️ Nikita&rsquo;s Official Etsy Listings</span>
                  <span className="rounded bg-[#ffeda8] px-2 py-0.5 text-[10px] font-bold text-[#111111]">
                    Live Shop
                  </span>
                </h3>
                <p className="text-xs text-slate-400 mt-1">
                  Direct URLs to all active Etsy listings. Click to open or copy link directly for clients.
                </p>
              </div>

              <a
                href="https://www.etsy.com/shop/Astraeon"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-xl bg-[#ffeda8] px-4 py-2 text-xs font-extrabold text-[#111111] hover:bg-[#fff0c2] transition shadow-md"
              >
                <span>Visit Storefront</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {ETSY_LISTINGS.map((listing) => {
                const isCopied = copiedKey === `etsy-${listing.id}`;

                return (
                  <div
                    key={listing.id}
                    className="flex flex-col justify-between rounded-2xl border border-white/10 bg-[#131620] p-5 shadow-lg hover:border-[#ffeda8]/60 transition"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2 mb-3">
                        <span className="rounded bg-[#ffeda8]/10 border border-[#ffeda8]/30 px-2 py-0.5 text-[10px] font-bold text-[#ffeda8]">
                          {listing.category}
                        </span>
                        {listing.badge ? (
                          <span className="rounded bg-[#da1884] px-2 py-0.5 text-[10px] font-bold text-white uppercase">
                            {listing.badge}
                          </span>
                        ) : null}
                      </div>

                      <h4 className="text-base font-extrabold text-white leading-snug">
                        {listing.title}
                      </h4>

                      <p className="mt-2 text-xs text-slate-400 leading-relaxed">
                        {listing.description}
                      </p>

                      <div className="mt-4 flex items-center justify-between text-xs font-semibold text-slate-300 bg-black/40 p-2 rounded-lg border border-white/5">
                        <span className="text-slate-400">Price Tier:</span>
                        <span className="text-[#ffeda8] font-bold">{listing.priceEstimate}</span>
                      </div>
                    </div>

                    <div className="mt-5 pt-4 border-t border-white/5 flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => copyToClipboard(listing.url, `etsy-${listing.id}`)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 text-[11px] font-semibold text-slate-300 hover:bg-white/10 hover:text-white transition"
                      >
                        {isCopied ? (
                          <>
                            <Check className="h-3.5 w-3.5 text-emerald-400" />
                            <span className="text-emerald-400">Copied!</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" />
                            <span>Copy Link</span>
                          </>
                        )}
                      </button>

                      <a
                        href={listing.url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-bold text-[#ffeda8] hover:underline"
                      >
                        <span>Open Etsy</span>
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ───────────────────────────────────────────────────────────── */}
        {/* TAB 3: CLIENTS DATABASE & EMAILS LEDGER */}
        {/* ───────────────────────────────────────────────────────────── */}
        {activeMainTab === "clients" && (
          <div>
            {/* Header & Action Controls */}
            <div className="mb-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              <div>
                <h3 className="text-lg font-extrabold text-white flex items-center gap-2">
                  <span>👥 Astraeon Client Master Database</span>
                  <span className="rounded bg-[#da1884] px-2 py-0.5 text-[10px] font-bold text-white">
                    {filteredClients.length} of {totalClientsCount} Clients
                  </span>
                </h3>
                <p className="text-xs text-slate-400 mt-1">
                  Complete history of all previous, recent, and repeat buyers, order volumes, emails, and birth data.
                </p>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopyAllEmails}
                  className="flex items-center gap-1.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-1.5 text-xs font-bold text-emerald-400 hover:bg-emerald-500/20 transition"
                  title={`Copy all ${allUniqueEmails.length} unique email addresses comma-separated for BCC blast`}
                >
                  {copiedKey === "all-emails-bcc" ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-400" />
                      <span>Copied {allUniqueEmails.length} Emails!</span>
                    </>
                  ) : (
                    <>
                      <Mail className="h-3.5 w-3.5" />
                      <span>Copy All Emails ({allUniqueEmails.length} BCC)</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleDownloadCsv}
                  className="flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:bg-white/10 transition"
                  title="Export database as CSV spreadsheet"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Download CSV</span>
                </button>

                <button
                  type="button"
                  onClick={() => setShowAddModal(true)}
                  className="flex items-center gap-1.5 rounded-xl bg-[#da1884] px-3.5 py-1.5 text-xs font-bold text-white hover:bg-[#f04e8a] transition shadow-md"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Add New Client</span>
                </button>
              </div>
            </div>

            {/* Live Waitlist Submissions Section (if any entries exist) */}
            {waitlistEntries.length > 0 && (
              <div className="mb-6 rounded-2xl border border-[#da1884]/30 bg-[#da1884]/5 p-4 shadow-lg">
                <div className="flex items-center justify-between gap-2 mb-3">
                  <div className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-[#da1884] animate-ping" />
                    <h4 className="text-sm font-extrabold text-white">
                      ⚡ Live Waitlist Signups ({waitlistEntries.length})
                    </h4>
                  </div>
                  <span className="text-[11px] text-slate-400">
                    Auto-saved from /membership waitlist form
                  </span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                  {waitlistEntries.map((w, idx) => (
                    <div
                      key={idx}
                      className="rounded-xl border border-white/10 bg-black/40 p-3 text-xs"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-white">{w.firstName}</span>
                        <span className="rounded bg-[#da1884] px-1.5 py-0.5 text-[9px] font-bold text-white uppercase">
                          {w.selectedTier || "Tier 1"}
                        </span>
                      </div>
                      <div className="mt-1 flex items-center justify-between text-slate-300">
                        <span className="text-[#ffeda8]">{w.email}</span>
                        <button
                          type="button"
                          onClick={() => copyToClipboard(w.email, `wl-email-${idx}`)}
                          className="text-slate-400 hover:text-white"
                        >
                          <Copy className="h-3 w-3" />
                        </button>
                      </div>
                      {w.note && (
                        <p className="mt-1.5 text-[11px] text-slate-400 italic">
                          "{w.note}"
                        </p>
                      )}
                      <div className="mt-2 text-[10px] text-slate-500">
                        {w.submittedAt ? new Date(w.submittedAt).toLocaleString() : "Recent"}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Filter Pills & Search */}
            <div className="mb-6 space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={() => setClientTierFilter("all")}
                  className={`rounded-full px-3 py-1 text-xs font-bold transition ${
                    clientTierFilter === "all"
                      ? "bg-white text-[#0d0f14]"
                      : "border border-white/10 bg-white/5 text-slate-400 hover:text-white"
                  }`}
                >
                  All ({totalClientsCount})
                </button>
                <button
                  onClick={() => setClientTierFilter("VIP")}
                  className={`rounded-full px-3 py-1 text-xs font-bold transition ${
                    clientTierFilter === "VIP"
                      ? "bg-[#da1884] text-white"
                      : "border border-white/10 bg-white/5 text-slate-400 hover:text-white"
                  }`}
                >
                  ⭐ VIP 3+ ({totalVIPs})
                </button>
                <button
                  onClick={() => setClientTierFilter("Repeat")}
                  className={`rounded-full px-3 py-1 text-xs font-bold transition ${
                    clientTierFilter === "Repeat"
                      ? "bg-[#ffeda8] text-[#111111]"
                      : "border border-white/10 bg-white/5 text-slate-400 hover:text-white"
                  }`}
                >
                  🔁 Repeat 2 ({totalRepeats})
                </button>
                <button
                  onClick={() => setClientTierFilter("hasEmail")}
                  className={`rounded-full px-3 py-1 text-xs font-bold transition ${
                    clientTierFilter === "hasEmail"
                      ? "bg-emerald-500 text-white"
                      : "border border-white/10 bg-white/5 text-slate-400 hover:text-white"
                  }`}
                >
                  ✉️ With Email ({totalWithEmail})
                </button>
                <button
                  onClick={() => setClientTierFilter("noEmail")}
                  className={`rounded-full px-3 py-1 text-xs font-bold transition ${
                    clientTierFilter === "noEmail"
                      ? "bg-amber-500 text-slate-950 font-extrabold shadow-sm"
                      : "border border-white/10 bg-white/5 text-slate-400 hover:text-white"
                  }`}
                >
                  📭 Without Email ({totalWithoutEmail})
                </button>
              </div>

              <div className="relative">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
                <input
                  type="text"
                  placeholder="Search clients by name, email, location, or purchased report name..."
                  value={clientSearch}
                  onChange={(e) => setClientSearch(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-[#131620] pl-10 pr-4 py-2.5 text-sm text-white placeholder-slate-500 focus:border-[#da1884] focus:outline-none"
                />
              </div>
            </div>

            {/* Clients Table */}
            <div className="rounded-2xl border border-white/10 bg-[#131620] overflow-hidden shadow-xl">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs text-slate-300">
                  <thead className="border-b border-white/10 bg-black/40 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    <tr>
                      <th className="px-4 py-3.5">Client Name</th>
                      <th className="px-4 py-3.5">Email Address</th>
                      <th className="px-4 py-3.5 text-center">Reports</th>
                      <th className="px-4 py-3.5">Status Tier</th>
                      <th className="px-4 py-3.5">Birth Location / Time</th>
                      <th className="px-4 py-3.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {filteredClients.map((client) => {
                      const isEmailCopied = copiedKey === `email-${client.id}`;
                      const isDataCopied = copiedKey === `data-${client.id}`;

                      return (
                        <tr
                          key={client.id}
                          className="hover:bg-white/5 transition cursor-pointer"
                          onClick={() => setSelectedClient(client)}
                        >
                          <td className="px-4 py-3 font-extrabold text-white">
                            <div className="flex items-center gap-2">
                              <span>{client.name}</span>
                              {client.partner ? (
                                <span className="text-[10px] text-[#ffeda8] font-normal">
                                  (w/ {client.partner})
                                </span>
                              ) : null}
                              {client.id.startsWith("custom-") ? (
                                <span className="text-[9px] bg-blue-500/20 text-blue-400 px-1.5 py-0.2 rounded">
                                  NEW
                                </span>
                              ) : null}
                            </div>
                          </td>

                          <td className="px-4 py-3 font-mono text-[11px]">
                            {client.email ? (
                              <div className="flex items-center gap-2">
                                <span className="text-[#ffeda8]">{client.email}</span>
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    copyToClipboard(client.email!, `email-${client.id}`);
                                  }}
                                  className="text-slate-400 hover:text-white"
                                  title="Copy Email"
                                >
                                  {isEmailCopied ? (
                                    <Check className="h-3 w-3 text-emerald-400" />
                                  ) : (
                                    <Copy className="h-3 w-3" />
                                  )}
                                </button>
                              </div>
                            ) : (
                              <span className="text-slate-600 italic">No email on record</span>
                            )}
                          </td>

                          <td className="px-4 py-3 text-center">
                            <span className="inline-flex items-center justify-center h-6 w-6 rounded-full bg-[#da1884]/20 border border-[#da1884]/40 font-bold text-[#da1884]">
                              {client.totalReports}
                            </span>
                          </td>

                          <td className="px-4 py-3">
                            <span
                              className={`rounded px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                                client.status === "VIP"
                                  ? "bg-[#da1884] text-white"
                                  : client.status === "Repeat"
                                  ? "bg-[#ffeda8] text-[#111111]"
                                  : "bg-white/10 text-slate-400"
                              }`}
                            >
                              {client.status}
                            </span>
                          </td>

                          <td className="px-4 py-3 text-[11px] text-slate-400">
                            <div>{client.pob || "Location on record"}</div>
                            {client.dob ? (
                              <div className="text-[10px] text-slate-500 font-mono">
                                {client.dob} {client.tob ? `· ${client.tob}` : ""}
                              </div>
                            ) : null}
                          </td>

                          <td className="px-4 py-3 text-right">
                            <div className="flex items-center justify-end gap-1.5">
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  const text = `${client.name} | DOB: ${client.dob || "N/A"} | TOB: ${
                                    client.tob || "N/A"
                                  } | POB: ${client.pob || "N/A"} | Reports: ${client.reportsList.join(", ")}`;
                                  copyToClipboard(text, `data-${client.id}`);
                                }}
                                className="rounded-lg border border-white/10 bg-white/5 px-2 py-1 text-[10px] font-semibold text-slate-300 hover:bg-white/10 hover:text-white"
                                title="Copy all birth data and report history"
                              >
                                {isDataCopied ? (
                                  <span className="text-emerald-400">Copied!</span>
                                ) : (
                                  <span>Copy Data</span>
                                )}
                              </button>

                              <button
                                type="button"
                                onClick={() => setSelectedClient(client)}
                                className="rounded-lg bg-white/10 px-2 py-1 text-[10px] font-bold text-white hover:bg-[#da1884]"
                              >
                                View
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ───────────────────────────────────────────────────────────── */}
        {/* TAB 4: MEMBERSHIP & DODO PAYMENTS HUB */}
        {/* ───────────────────────────────────────────────────────────── */}
        {activeMainTab === "waitlist" && (
          <div className="space-y-8">
            {/* DODO PAYMENTS LAUNCH CONTROL CARD */}
            <div className="rounded-2xl border border-emerald-500/40 bg-gradient-to-r from-[#11241a] via-[#131b20] to-[#12141c] p-6 shadow-xl relative overflow-hidden">
              <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 border-b border-white/10 pb-5">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="h-2.5 w-2.5 rounded-full bg-emerald-400 animate-pulse" />
                    <h3 className="text-xl font-extrabold text-white">
                      🦤 Dodo Payments &amp; Membership Launch Control
                    </h3>
                  </div>
                  <p className="text-xs text-slate-300">
                    Manage your 3 Dodo Payments checkout links and switch seamlessly between Waitlist and Live Membership checkout.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <Link
                    to="/join"
                    target="_blank"
                    className="flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-emerald-500 transition shadow-md"
                  >
                    <span>🚀 Open Live Checkout (/join)</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </Link>

                  <Link
                    to="/membership"
                    target="_blank"
                    className="flex items-center gap-1.5 rounded-xl bg-[#da1884] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#f04e8a] transition shadow-md"
                  >
                    <span>📋 Open Waitlist (/membership)</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </Link>

                  <Link
                    to="/membership/thank-you"
                    target="_blank"
                    className="flex items-center gap-1.5 rounded-xl border border-white/20 bg-white/5 px-3 py-2 text-xs font-bold text-slate-200 hover:bg-white/10 transition"
                  >
                    <span>🎉 Thank You Page</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>

              {/* Dodo Product Links Form */}
              <form onSubmit={handleSaveDodo} className="mt-5 space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                  <div>
                    <label className="text-emerald-300 font-bold block mb-1">
                      Tier 1: Monthly Astrology ($8.39/mo)
                    </label>
                    <input
                      type="url"
                      value={dodoLinks.monthly || ""}
                      onChange={(e) => setDodoLinks({ ...dodoLinks, monthly: e.target.value })}
                      placeholder="https://checkout.dodopayments.com/buy/..."
                      className="w-full rounded-lg bg-black/60 border border-white/15 px-3 py-2 text-xs text-slate-200 font-mono focus:border-emerald-400 focus:outline-hidden"
                    />
                  </div>

                  <div>
                    <label className="text-[#ffeda8] font-bold block mb-1">
                      Tier 2: Personal Weekly ($17.49/mo) ⭐
                    </label>
                    <input
                      type="url"
                      value={dodoLinks.weekly || ""}
                      onChange={(e) => setDodoLinks({ ...dodoLinks, weekly: e.target.value })}
                      placeholder="https://checkout.dodopayments.com/buy/..."
                      className="w-full rounded-lg bg-black/60 border border-white/15 px-3 py-2 text-xs text-slate-200 font-mono focus:border-emerald-400 focus:outline-hidden"
                    />
                  </div>

                  <div>
                    <label className="text-[#f472b6] font-bold block mb-1">
                      Tier 3: Personal Astrologer ($27.99/mo)
                    </label>
                    <input
                      type="url"
                      value={dodoLinks.astrologer || ""}
                      onChange={(e) => setDodoLinks({ ...dodoLinks, astrologer: e.target.value })}
                      placeholder="https://checkout.dodopayments.com/buy/..."
                      className="w-full rounded-lg bg-black/60 border border-white/15 px-3 py-2 text-xs text-slate-200 font-mono focus:border-emerald-400 focus:outline-hidden"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2">
                  <span className="text-[11px] text-slate-400">
                    💡 When customer clicks checkout, customer&rsquo;s email and name are automatically appended to Dodo Payments URL.
                  </span>
                  <button
                    type="submit"
                    className="flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-500 transition shadow-sm"
                  >
                    {dodoSaved ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-white" />
                        <span>Saved Dodo Links!</span>
                      </>
                    ) : (
                      <span>Save Dodo Product Links</span>
                    )}
                  </button>
                </div>
              </form>
            </div>

            {/* LIVE PAID MEMBERSHIP ORDERS WITH BIRTH CHART DATA */}
            {membershipOrders.length > 0 && (
              <div className="rounded-2xl border border-purple-500/40 bg-purple-950/20 p-6 shadow-xl space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full bg-purple-400 animate-pulse" />
                    <h4 className="text-base font-extrabold text-white">
                      🌟 Paid Membership Orders &amp; Birth Chart Data ({membershipOrders.length})
                    </h4>
                  </div>
                  <span className="text-xs text-purple-300 font-medium">Ready for September 1 calculation</span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {membershipOrders.map((order, idx) => (
                    <div
                      key={idx}
                      className="rounded-xl border border-purple-500/30 bg-[#131620] p-4 text-xs space-y-2 shadow-md"
                    >
                      <div className="flex items-start justify-between">
                        <span className="font-extrabold text-white text-sm">{order.name}</span>
                        <span className="rounded bg-[#da1884] px-2 py-0.5 text-[10px] font-bold text-white">
                          {order.tierName || order.selectedTier}
                        </span>
                      </div>
                      <div className="text-[#ffeda8] font-mono">{order.email}</div>
                      {order.whatsapp && (
                        <div className="text-slate-400">WhatsApp: <span className="text-white">{order.whatsapp}</span></div>
                      )}
                      <div className="rounded bg-black/40 p-2 border border-white/5 space-y-1">
                        <div className="text-slate-300">
                          <span className="text-slate-500 font-bold">DOB:</span> {order.birthDate} at {order.birthTime}
                        </div>
                        <div className="text-slate-300">
                          <span className="text-slate-500 font-bold">City:</span> {order.birthPlace}
                        </div>
                        <div className="text-slate-400 text-[10px]">
                          <span className="text-slate-500 font-bold">Source:</span> {order.timeSource}
                        </div>
                      </div>
                      {order.note && (
                        <div className="text-slate-300 italic text-[11px] bg-white/5 p-2 rounded">
                          &ldquo;{order.note}&rdquo;
                        </div>
                      )}
                      <div className="text-[10px] text-slate-500 pt-1 border-t border-white/5">
                        {order.submittedAt ? new Date(order.submittedAt).toLocaleString() : "Recently"}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Header & Status Card for Waitlist */}
            <div className="rounded-2xl border border-[#da1884]/40 bg-[#da1884]/5 p-6 shadow-xl">
              <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="h-2.5 w-2.5 rounded-full bg-[#da1884] animate-ping" />
                    <h3 className="text-xl font-extrabold text-white">
                      ⚡ Astraeon Membership Waitlist Signups ({waitlistEntries.length})
                    </h3>
                  </div>
                  <p className="text-xs text-slate-300">
                    Real-time visitor submissions from the <code className="text-[#ffeda8]">/membership</code> page.
                    Connected directly to your Google Sheet + automatic Gmail auto-responder.
                  </p>
                </div>

                {/* Actions */}
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={handleDownloadWaitlistCsv}
                    disabled={waitlistEntries.length === 0}
                    className="flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs font-semibold text-slate-200 hover:bg-white/10 disabled:opacity-40 transition"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>Download CSV</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleAddTestWaitlist}
                    className="flex items-center gap-1.5 rounded-xl border border-[#ffeda8]/30 bg-[#ffeda8]/10 px-3 py-2 text-xs font-bold text-[#ffeda8] hover:bg-[#ffeda8]/20 transition"
                    title="Add a test record to preview layout"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>➕ Add Test Entry</span>
                  </button>

                  {waitlistEntries.length > 0 && (
                    <button
                      type="button"
                      onClick={handleClearWaitlist}
                      className="rounded-xl border border-rose-500/20 bg-rose-500/10 px-2.5 py-2 text-xs font-semibold text-rose-400 hover:bg-rose-500/20 transition"
                      title="Clear test submissions from browser memory"
                    >
                      Clear Local
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Submissions List / Grid */}
            {waitlistEntries.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-white/10 bg-[#131620]/60 p-12 text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-white/5 text-slate-400 mb-3">
                  <Mail className="h-6 w-6" />
                </div>
                <h4 className="text-base font-extrabold text-white">
                  No local waitlist signups recorded on this browser yet
                </h4>
                <p className="text-xs text-slate-400 max-w-md mx-auto mt-2 leading-relaxed">
                  As soon as anyone fills the form at <a href="/membership" target="_blank" className="text-[#da1884] underline">/membership</a>, their details will immediately be saved to your Google Sheet, receive an automated email, and stream into this dashboard!
                </p>
                <div className="mt-6 flex items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={handleAddTestWaitlist}
                    className="rounded-xl bg-[#da1884] px-4 py-2 text-xs font-bold text-white hover:bg-[#f04e8a] transition shadow-lg"
                  >
                    🧪 Add Sample Test Signup
                  </button>
                  <a
                    href="https://nikitaastraeon.vercel.app/membership"
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-xs font-semibold text-slate-300 hover:text-white"
                  >
                    Open Live Waitlist Site →
                  </a>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-extrabold text-white flex items-center gap-2">
                    <span>Recent Signups ({waitlistEntries.length})</span>
                    <span className="text-xs font-normal text-slate-400">· Sorted newest first</span>
                  </h4>
                  <button
                    type="button"
                    onClick={() => {
                      const allWlEmails = waitlistEntries
                        .map((w) => (w.email || "").trim())
                        .filter(Boolean)
                        .join(", ");
                      copyToClipboard(allWlEmails, "copy-all-wl-emails");
                    }}
                    className="text-xs font-bold text-[#ffeda8] hover:underline flex items-center gap-1"
                  >
                    {copiedKey === "copy-all-wl-emails" ? (
                      <span className="text-emerald-400">Copied All Waitlist Emails!</span>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        <span>Copy All Waitlist Emails</span>
                      </>
                    )}
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {waitlistEntries.map((entry, idx) => {
                    const isCopied = copiedKey === `wl-entry-${idx}`;
                    return (
                      <div
                        key={idx}
                        className="rounded-2xl border border-white/10 bg-[#131620] p-5 shadow-lg flex flex-col justify-between"
                      >
                        <div>
                          <div className="flex items-start justify-between gap-2 mb-2">
                            <span className="text-base font-extrabold text-white">
                              {entry.firstName || entry.name || "Waitlist Member"}
                            </span>
                            <span className="rounded bg-[#da1884] px-2 py-0.5 text-[10px] font-bold text-white uppercase tracking-wider">
                              {entry.selectedTier || "Tier 1"}
                            </span>
                          </div>

                          <div className="mt-3 flex items-center justify-between rounded-lg bg-black/40 p-2.5 border border-white/5 font-mono text-xs">
                            <span className="text-[#ffeda8] truncate mr-2">{entry.email}</span>
                            <button
                              type="button"
                              onClick={() => copyToClipboard(entry.email, `wl-entry-${idx}`)}
                              className="text-slate-400 hover:text-white"
                              title="Copy Email"
                            >
                              {isCopied ? (
                                <Check className="h-3.5 w-3.5 text-emerald-400" />
                              ) : (
                                <Copy className="h-3.5 w-3.5" />
                              )}
                            </button>
                          </div>

                          {entry.note && (
                            <div className="mt-3 rounded-lg bg-white/5 p-3 text-xs text-slate-300 border border-white/5">
                              <span className="text-[10px] font-bold text-slate-400 uppercase block mb-0.5">
                                Member Note:
                              </span>
                              <p className="italic leading-relaxed">"{entry.note}"</p>
                            </div>
                          )}
                        </div>

                        <div className="mt-4 pt-3 border-t border-white/5 flex items-center justify-between text-[11px] text-slate-500">
                          <span>
                            {entry.submittedAt
                              ? new Date(entry.submittedAt).toLocaleString()
                              : "Just now"}
                          </span>
                          <span className="text-emerald-400 font-semibold">● Google Sheets Sync</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}

        {/* ── Client Detail Modal ───────────────────────────────────── */}
        {selectedClient && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-in fade-in">
            <div className="w-full max-w-xl rounded-2xl border border-white/20 bg-[#131620] p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
              <div className="flex items-start justify-between border-b border-white/10 pb-4">
                <div>
                  <span
                    className={`rounded px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                      selectedClient.status === "VIP"
                        ? "bg-[#da1884] text-white"
                        : selectedClient.status === "Repeat"
                        ? "bg-[#ffeda8] text-[#111111]"
                        : "bg-white/10 text-slate-400"
                    }`}
                  >
                    {selectedClient.status} Client · {selectedClient.totalReports} Reports
                  </span>
                  <h3 className="mt-2 text-xl font-extrabold text-white">
                    {selectedClient.name}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedClient(null)}
                  className="rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 text-xs font-bold text-slate-400 hover:text-white"
                >
                  ✕ Close
                </button>
              </div>

              {/* Email & Birth Info */}
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="rounded-xl border border-white/5 bg-black/40 p-3">
                  <div className="text-[10px] font-bold text-slate-500 uppercase">Email Address</div>
                  <div className="mt-1 font-mono text-[#ffeda8]">
                    {selectedClient.email || "No email on record"}
                  </div>
                </div>

                <div className="rounded-xl border border-white/5 bg-black/40 p-3">
                  <div className="text-[10px] font-bold text-slate-500 uppercase">Birth Location</div>
                  <div className="mt-1 text-slate-200">{selectedClient.pob || "Not specified"}</div>
                </div>

                <div className="rounded-xl border border-white/5 bg-black/40 p-3">
                  <div className="text-[10px] font-bold text-slate-500 uppercase">Date of Birth</div>
                  <div className="mt-1 text-slate-200">{selectedClient.dob || "Not specified"}</div>
                </div>

                <div className="rounded-xl border border-white/5 bg-black/40 p-3">
                  <div className="text-[10px] font-bold text-slate-500 uppercase">Time of Birth</div>
                  <div className="mt-1 text-slate-200">{selectedClient.tob || "Not specified"}</div>
                </div>
              </div>

              {/* Purchased Reports List */}
              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                  Delivered Reports History ({selectedClient.reportsList.length}):
                </div>
                <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
                  {selectedClient.reportsList.map((rep, idx) => (
                    <div
                      key={idx}
                      className="flex items-center gap-2 rounded-lg border border-white/5 bg-white/5 p-2 text-xs text-slate-200"
                    >
                      <span className="text-[#da1884] font-bold">✓</span>
                      <span>{rep}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Notes */}
              {selectedClient.notes ? (
                <div className="rounded-xl border border-[#ffeda8]/30 bg-[#ffeda8]/5 p-3.5 text-xs text-slate-200">
                  <div className="font-bold text-[#ffeda8] mb-1">✦ Client Notes & Special Questions:</div>
                  <p className="leading-relaxed whitespace-pre-line text-slate-300">
                    {selectedClient.notes}
                  </p>
                </div>
              ) : null}

              {/* Copy Full Record */}
              <div className="pt-3 border-t border-white/10 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const text = `${selectedClient.name} | ${selectedClient.email || "No Email"} | DOB: ${
                      selectedClient.dob || "N/A"
                    } | TOB: ${selectedClient.tob || "N/A"} | POB: ${selectedClient.pob || "N/A"} | Reports: ${selectedClient.reportsList.join(", ")}`;
                    copyToClipboard(text, "modal-copy");
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#da1884] px-4 py-2 text-xs font-bold text-white hover:bg-[#f04e8a] transition"
                >
                  <Copy className="h-3.5 w-3.5" />
                  <span>
                    {copiedKey === "modal-copy" ? "Copied Full Record!" : "Copy Full Client Profile"}
                  </span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ── Add New Client Modal ──────────────────────────────────── */}
        {showAddModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-in fade-in">
            <div className="w-full max-w-lg rounded-2xl border border-white/20 bg-[#131620] p-6 shadow-2xl space-y-4">
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <div className="flex items-center gap-2">
                  <Plus className="h-5 w-5 text-[#da1884]" />
                  <h3 className="text-lg font-extrabold text-white">Add New Client</h3>
                </div>
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="text-slate-400 hover:text-white"
                >
                  ✕
                </button>
              </div>

              <form onSubmit={handleAddClient} className="space-y-3.5 text-xs">
                <div>
                  <label className="block text-slate-400 font-bold mb-1">
                    Client Full Name <span className="text-[#da1884]">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Sarah Jenkins"
                    value={newClientName}
                    onChange={(e) => setNewClientName(e.target.value)}
                    className="w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-white focus:border-[#da1884] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-slate-400 font-bold mb-1">Email Address</label>
                  <input
                    type="email"
                    placeholder="e.g. sarah@example.com"
                    value={newClientEmail}
                    onChange={(e) => setNewClientEmail(e.target.value)}
                    className="w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-white focus:border-[#da1884] focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-slate-400 font-bold mb-1">Date of Birth</label>
                    <input
                      type="text"
                      placeholder="e.g. 1994-08-15"
                      value={newClientDob}
                      onChange={(e) => setNewClientDob(e.target.value)}
                      className="w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-white focus:border-[#da1884] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-400 font-bold mb-1">Time of Birth</label>
                    <input
                      type="text"
                      placeholder="e.g. 14:30 / 2:30 PM"
                      value={newClientTob}
                      onChange={(e) => setNewClientTob(e.target.value)}
                      className="w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-white focus:border-[#da1884] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-slate-400 font-bold mb-1">Place of Birth (City, Country)</label>
                  <input
                    type="text"
                    placeholder="e.g. Austin, Texas, USA"
                    value={newClientPob}
                    onChange={(e) => setNewClientPob(e.target.value)}
                    className="w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-white focus:border-[#da1884] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-slate-400 font-bold mb-1">
                    Purchased Reports <span className="text-slate-500 font-normal">(comma separated)</span>
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. The Blueprint, 12-Month Forecast"
                    value={newClientReports}
                    onChange={(e) => setNewClientReports(e.target.value)}
                    className="w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-white focus:border-[#da1884] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-slate-400 font-bold mb-1">Client Questions / Notes</label>
                  <textarea
                    rows={2}
                    placeholder="e.g. Career transition timing..."
                    value={newClientNotes}
                    onChange={(e) => setNewClientNotes(e.target.value)}
                    className="w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-white focus:border-[#da1884] focus:outline-none"
                  />
                </div>

                <div className="pt-2 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowAddModal(false)}
                    className="rounded-xl border border-white/10 bg-white/5 px-4 py-2 font-bold text-slate-400 hover:text-white"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="rounded-xl bg-[#da1884] px-4 py-2 font-bold text-white hover:bg-[#f04e8a]"
                  >
                    Save Client Record
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </main>

      {/* ── Footer ───────────────────────────────────────────────── */}
      <footer className="mt-20 border-t border-white/10 py-8 text-center text-xs text-slate-500">
        <p>© {new Date().getFullYear()} Astraeon · Private Master Hub & Client Database for Nikita Gupta</p>
      </footer>
    </div>
  );
}
