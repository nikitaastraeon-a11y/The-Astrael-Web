import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "react-router-dom";
import { ArrowLeft, Download, FileText, Star, Clock, Gift } from "lucide-react";
import Navbar from "@/components/Navbar";
import EmailGateModal from "@/components/EmailGateModal";

type Category = "all" | "free" | "reports" | "pdfs" | "sessions";

interface Product {
  id: string;
  category: Exclude<Category, "all">;
  icon: string;
  tag: string;
  title: string;
  description: string;
  includes: string[];
  usd: string;
  inr: string;
  deliveryNote: string;
  orderLink?: string;       // paid products
  downloadUrl?: string;     // free products
  storageKey?: string;      // free products — localStorage key
  badge?: string;
}

const products: Product[] = [
  {
    id: "vedic-cheatsheet",
    category: "free",
    icon: "✦",
    tag: "Free Download",
    title: "Vedic Astrology Cheat Sheet",
    description:
      "A complete 5-page reference covering all 12 signs, 9 planets, 12 houses, special aspects, and key yogas — with hand-drawn vector glyphs. Print-ready PDF format.",
    includes: [
      "12 Rashis — element, modality, ruler, keywords",
      "9 Grahas — Sanskrit names and full significations",
      "12 Bhavas — body part, domain, and themes",
      "Drishti — special aspects for Mars, Jupiter, Saturn, Rahu/Ketu",
      "8 key yogas explained in plain language",
    ],
    usd: "Free",
    inr: "₹0",
    deliveryNote: "Instant download — open in Chrome, Cmd+P to save as PDF",
    downloadUrl: "/downloads/vedic-astrology-cheatsheet.html",
    storageKey: "astraeon_cheatsheet_email",
    badge: "Free",
  },
  {
    id: "kundli-report",
    category: "reports",
    icon: "✦",
    tag: "Personalized Report",
    title: "Kundli Report",
    description:
      "A full 32-page Vedic birth chart analysis. Covers your lagna, planets, dashas, and current transits — written personally for you, not generated.",
    includes: [
      "North Indian chart with all planet positions",
      "Ascendant and house-by-house analysis",
      "Dasha timeline for the next 10 years",
      "Current transit overview",
      "Honest, pattern-based insights (no remedies)",
    ],
    usd: "$22",
    inr: "₹1,799",
    deliveryNote: "Delivered within 3–5 days via email (PDF)",
    orderLink: "mailto:nikita.astraeon@gmail.com?subject=Kundli%20Report%20Order",
    badge: "Most Ordered",
  },
  {
    id: "transit-snapshot",
    category: "reports",
    icon: "◯",
    tag: "Personalized Report",
    title: "Transit Snapshot",
    description:
      "A focused 8–10 page report on what the current planetary transits mean for your chart specifically. Good for understanding a particular phase you're in.",
    includes: [
      "Key transits affecting your chart right now",
      "What each transit is activating in your life",
      "Timeline of when the energy shifts",
    ],
    usd: "$12",
    inr: "₹999",
    deliveryNote: "Delivered within 2–3 days via email (PDF)",
    orderLink: "mailto:nikita.astraeon@gmail.com?subject=Transit%20Snapshot%20Order",
  },
  {
    id: "dasha-guide",
    category: "reports",
    icon: "☽",
    tag: "Personalized Report",
    title: "Dasha Period Guide",
    description:
      "Your current and upcoming mahadashas explained. Understand the broad energetic chapters of your life through Vedic planetary periods.",
    includes: [
      "Current mahadasha and antardasha breakdown",
      "What each period tends to activate",
      "Upcoming dasha transitions in the next 5 years",
      "Personal chart context for each period",
    ],
    usd: "$14",
    inr: "₹1,149",
    deliveryNote: "Delivered within 2–3 days via email (PDF)",
    orderLink: "mailto:nikita.astraeon@gmail.com?subject=Dasha%20Guide%20Order",
  },
  {
    id: "rahu-ketu-pdf",
    category: "pdfs",
    icon: "∞",
    tag: "PDF Guide",
    title: "Rahu & Ketu: The Nodes of the Moon",
    description:
      "A deep-dive into what Rahu and Ketu really mean in Vedic astrology. Where obsession lives, where wisdom hides, and why the nodal axis is the most misunderstood part of the chart.",
    includes: [
      "What Rahu and Ketu actually represent",
      "Rahu and Ketu through all 12 houses",
      "Nodal axis as a life theme (not a curse)",
      "Interpreting your own nodal placement",
    ],
    usd: "$9",
    inr: "₹749",
    deliveryNote: "Instant download after payment",
    orderLink: "mailto:nikita.astraeon@gmail.com?subject=Rahu%20Ketu%20PDF%20Order",
    badge: "New",
  },
  {
    id: "reading-your-chart-pdf",
    category: "pdfs",
    icon: "§",
    tag: "PDF Guide",
    title: "How to Read Your Own Chart",
    description:
      "A structured beginner's guide to understanding your Vedic birth chart without needing an astrologer. Learn what the houses, planets, and signs are actually saying.",
    includes: [
      "The 12 houses and what each one governs",
      "Planet dignities and what they mean in practice",
      "How to identify the dominant themes in your chart",
      "A self-reflection framework to use alongside your chart",
    ],
    usd: "$8",
    inr: "₹649",
    deliveryNote: "Instant download after payment",
    orderLink: "mailto:nikita.astraeon@gmail.com?subject=Chart%20Reading%20PDF%20Order",
  },
  {
    id: "listening-session",
    category: "sessions",
    icon: "—",
    tag: "Live Session",
    title: "Listening Session",
    description:
      "A one-on-one session where we look at what's going on in your life through the lens of your chart, transits, and moon cycles. No script. Just an honest conversation.",
    includes: [
      "20 or 40 minute options",
      "Google Meet or WhatsApp call",
      "Birth chart pulled before the session",
      "Astrological context for what you're experiencing",
    ],
    usd: "$12 / $20",
    inr: "₹999 / ₹1,699",
    deliveryNote: "Scheduled within 2–4 days of booking",
    orderLink: "mailto:nikita.astraeon@gmail.com?subject=Listening%20Session%20Booking",
  },
];

const CATEGORIES: { key: Category; label: string }[] = [
  { key: "all", label: "All" },
  { key: "free", label: "Free" },
  { key: "reports", label: "Reports" },
  { key: "pdfs", label: "PDF Guides" },
  { key: "sessions", label: "Sessions" },
];

const iconMap: Record<Exclude<Category, "all">, React.ReactNode> = {
  free: <Gift size={13} />,
  reports: <FileText size={13} />,
  pdfs: <Download size={13} />,
  sessions: <Clock size={13} />,
};

const Shop = () => {
  const [active, setActive] = useState<Category>("all");
  const [gateProduct, setGateProduct] = useState<Product | null>(null);

  const filtered = active === "all" ? products : products.filter((p) => p.category === active);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <main className="pt-28 pb-24 px-6">
        <div className="max-w-5xl mx-auto">

          {/* Back */}
          <motion.div
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            className="mb-14"
          >
            <Link
              to="/"
              className="inline-flex items-center gap-2 font-mono text-[11px] tracking-[0.18em] uppercase text-muted-foreground hover:text-foreground transition-colors"
            >
              <ArrowLeft size={14} />
              Back
            </Link>
          </motion.div>

          {/* Header */}
          <div className="mb-14">
            <motion.p
              className="font-mono text-[10px] tracking-[0.28em] uppercase text-muted-foreground mb-4"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            >
              Astraeon <span className="text-foreground/30 mx-2">✦</span> Shop
            </motion.p>

            <motion.h1
              className="font-display text-4xl md:text-6xl font-bold text-foreground mb-5 leading-tight"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              Things worth having.
            </motion.h1>

            <motion.p
              className="font-body text-base text-muted-foreground max-w-xl leading-relaxed"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.15 }}
            >
              Reports written by hand, PDFs built from years of studying charts, and sessions
              that actually make you think. No remedies, no superstition.
            </motion.p>
          </div>

          {/* Filter tabs */}
          <motion.div
            className="flex items-center gap-1 mb-12 border-b border-border pb-0"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
          >
            {CATEGORIES.map(({ key, label }) => (
              <button
                key={key}
                onClick={() => setActive(key)}
                className={`relative px-4 py-2.5 font-mono text-[11px] tracking-[0.14em] uppercase transition-colors ${
                  active === key
                    ? "text-foreground"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {label}
                {active === key && (
                  <motion.div
                    layoutId="tab-underline"
                    className="absolute bottom-0 left-0 right-0 h-[1.5px] bg-foreground"
                  />
                )}
              </button>
            ))}
          </motion.div>

          {/* Product grid */}
          <AnimatePresence mode="wait">
            <motion.div
              key={active}
              className="divide-y divide-border"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 4 }}
              transition={{ duration: 0.25 }}
            >
              {filtered.map((product, i) => (
                <motion.div
                  key={product.id}
                  className="py-10 first:pt-0"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.06, duration: 0.4 }}
                >
                  <div className="grid md:grid-cols-[1fr_auto] gap-8 items-start">
                    <div>
                      {/* Category tag + badge */}
                      <div className="flex items-center gap-3 mb-3">
                        <span className="inline-flex items-center gap-1.5 font-mono text-[10px] tracking-[0.18em] uppercase text-muted-foreground">
                          {iconMap[product.category]}
                          {product.tag}
                        </span>
                        {product.badge && (
                          <span className="font-mono text-[9px] tracking-[0.15em] uppercase px-2 py-0.5 border border-foreground/30 text-foreground/60">
                            {product.badge}
                          </span>
                        )}
                      </div>

                      {/* Title */}
                      <div className="flex items-start gap-3 mb-3">
                        <span className="font-display text-xl text-foreground/50 mt-0.5 leading-none">
                          {product.icon}
                        </span>
                        <h2 className="font-display text-2xl md:text-3xl font-bold text-foreground leading-snug">
                          {product.title}
                        </h2>
                      </div>

                      {/* Description */}
                      <p className="font-body text-[15px] text-muted-foreground leading-[1.8] max-w-xl mb-5">
                        {product.description}
                      </p>

                      {/* Includes */}
                      <ul className="space-y-1.5 mb-5">
                        {product.includes.map((item) => (
                          <li key={item} className="flex items-start gap-2.5 font-mono text-[11px] text-muted-foreground">
                            <span className="text-foreground/40 mt-0.5">✦</span>
                            {item}
                          </li>
                        ))}
                      </ul>

                      {/* Delivery note */}
                      <p className="font-mono text-[10px] tracking-[0.1em] uppercase text-muted-foreground/60">
                        {product.deliveryNote}
                      </p>
                    </div>

                    {/* Price + CTA */}
                    <div className="flex flex-col items-start md:items-end gap-4 min-w-[140px]">
                      <div className="border border-border px-5 py-4 text-right bg-secondary/20 min-w-[130px]">
                        <p className="font-display text-2xl text-foreground leading-none mb-1">{product.usd}</p>
                        <p className="font-mono text-[11px] text-muted-foreground">{product.inr}</p>
                      </div>

                      {product.category === "free" ? (
                        <button
                          onClick={() => setGateProduct(product)}
                          className="w-full text-center px-6 py-3 bg-foreground text-background font-mono text-[11px] tracking-[0.18em] uppercase hover:bg-foreground/85 transition-colors"
                        >
                          Get Free →
                        </button>
                      ) : (
                        <a
                          href={product.orderLink}
                          className="w-full text-center px-6 py-3 bg-foreground text-background font-mono text-[11px] tracking-[0.18em] uppercase hover:bg-foreground/85 transition-colors"
                        >
                          Order →
                        </a>
                      )}
                    </div>
                  </div>
                </motion.div>
              ))}
            </motion.div>
          </AnimatePresence>

          {/* Bottom note */}
          <motion.div
            className="mt-16 pt-10 border-t border-border"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
          >
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
              <div>
                <p className="font-display text-xl text-foreground mb-1">Have a question before ordering?</p>
                <p className="font-body text-sm text-muted-foreground">
                  Reach out and I'll get back to you within a day.
                </p>
              </div>
              <a
                href="mailto:nikita.astraeon@gmail.com"
                className="inline-flex items-center gap-2 border border-border px-6 py-3 font-mono text-[11px] tracking-[0.15em] uppercase text-muted-foreground hover:text-foreground hover:border-foreground/50 transition-colors"
              >
                <Star size={12} />
                nikita.astraeon@gmail.com
              </a>
            </div>
          </motion.div>

        </div>
      </main>
      {/* Email gate modal for free products */}
      <EmailGateModal
        isOpen={!!gateProduct}
        onClose={() => setGateProduct(null)}
        productTitle={gateProduct?.title ?? ""}
        downloadUrl={gateProduct?.downloadUrl ?? ""}
        storageKey={gateProduct?.storageKey ?? ""}
      />
    </div>
  );
};

export default Shop;
