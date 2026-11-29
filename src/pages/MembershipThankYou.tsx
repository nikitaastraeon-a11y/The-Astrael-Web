import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { CheckCircle2, Sparkles, Calendar, Clock, Compass, Mail, ArrowRight } from "lucide-react";

export default function MembershipThankYou() {
  const [searchParams] = useSearchParams();
  const [orderDetails, setOrderDetails] = useState<{
    name?: string;
    email?: string;
    tier?: string;
    birthDate?: string;
    birthTime?: string;
    birthPlace?: string;
  }>({});

  useEffect(() => {
    document.title = "Welcome to Astraeon Membership — Confirmation";
    window.scrollTo(0, 0);

    // Load from URL params or localStorage
    const name = searchParams.get("name") || "";
    const email = searchParams.get("email") || "";
    const tier = searchParams.get("tier") || "";

    const lastOrder = JSON.parse(localStorage.getItem("astraeon_last_membership_order") || "{}");
    setOrderDetails({
      name: name || lastOrder.name || "Founding Member",
      email: email || lastOrder.email || "",
      tier: tier || lastOrder.tierName || "Personal Weekly ($17.49/mo)",
      birthDate: lastOrder.birthDate || "",
      birthTime: lastOrder.birthTime || "",
      birthPlace: lastOrder.birthPlace || "",
    });
  }, [searchParams]);

  return (
    <div className="sales min-h-screen bg-[#fffdf5] text-[#111111] antialiased selection:bg-[#da1884]/20 selection:text-[#da1884]">
      {/* ── Top Header ──────────────────────────────────────────────── */}
      <header className="border-b border-[#ffeda8] bg-white/95 backdrop-blur-md py-4 px-6 sticky top-0 z-30">
        <div className="mx-auto max-w-[1100px] flex items-center justify-between">
          <Link to="/" className="font-extrabold text-lg tracking-tight text-[#111111]">
            ASTRAEON
          </Link>
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#da1884]">
            <span>✦</span>
            <span>Founding Member</span>
          </div>
        </div>
      </header>

      {/* ── Main Confirmation Content ────────────────────────────────── */}
      <main className="mx-auto max-w-[760px] px-5 py-14 sm:py-20 text-center">
        {/* Celebration Icon */}
        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-[#da1884]/10 text-[#da1884] shadow-sm animate-bounce duration-1000">
          <Sparkles className="h-10 w-10 text-[#da1884]" />
        </div>

        <span className="mt-8 inline-block rounded-full bg-[#ffeda8] px-3.5 py-1 text-[11px] font-extrabold uppercase tracking-widest text-[#111111]">
          ✦ ENROLLMENT CONFIRMED ✦
        </span>

        <h1 className="mt-4 text-3xl sm:text-5xl font-extrabold tracking-tight text-[#111111] leading-tight">
          YOU&rsquo;RE IN THE CIRCLE.
          <br />
          <span className="text-[#da1884]">YOUR LIVING MAP BEGINS NOW.</span>
        </h1>

        <p className="sales-prose mt-6 text-lg sm:text-xl text-[var(--ink-soft)] max-w-[620px] mx-auto">
          Welcome, <strong>{orderDetails.name || "friend"}</strong>. Your founding membership is secured at your locked-in 30% discount. Your chart calculations are underway.
        </p>

        {/* ── Membership Summary Card ───────────────────────────────── */}
        <div className="mt-10 rounded-2xl border-2 border-[#ffeda8] bg-white p-6 sm:p-8 text-left shadow-sm">
          <div className="flex items-center justify-between border-b border-[var(--line)] pb-4">
            <div>
              <div className="text-[11px] font-bold uppercase tracking-wider text-[#da1884]">
                Confirmed Membership
              </div>
              <div className="text-lg font-extrabold text-[#111111] mt-0.5">
                {orderDetails.tier}
              </div>
            </div>
            <div className="rounded-full bg-[#da1884]/10 text-[#da1884] px-3 py-1 text-xs font-extrabold">
              Active Founding Rate
            </div>
          </div>

          <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs text-[var(--ink-soft)]">
            <div>
              <span className="font-bold text-[#111111] block">Delivery Email:</span>
              <span className="font-mono text-[13px] text-[#111111]">{orderDetails.email || "Registered Email"}</span>
            </div>
            {orderDetails.birthPlace && (
              <div>
                <span className="font-bold text-[#111111] block">Birth Chart Location:</span>
                <span>{orderDetails.birthPlace}</span>
              </div>
            )}
            {orderDetails.birthDate && (
              <div>
                <span className="font-bold text-[#111111] block">Date &amp; Time of Birth:</span>
                <span>{orderDetails.birthDate} {orderDetails.birthTime ? `at ${orderDetails.birthTime}` : ""}</span>
              </div>
            )}
          </div>
        </div>

        {/* ── What Happens Next (Timeline) ──────────────────────────── */}
        <div className="mt-12 text-left">
          <h2 className="text-xl font-extrabold text-[#111111] text-center mb-6">
            WHAT HAPPENS NEXT
          </h2>

          <div className="space-y-4 max-w-[620px] mx-auto">
            <div className="rounded-xl border border-[var(--line)] bg-white p-5 flex items-start gap-4 shadow-2xs">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#da1884]/10 text-[#da1884]">
                <Calendar className="h-5 w-5" />
              </div>
              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-[#da1884]">
                  October 1, 2026
                </div>
                <div className="font-extrabold text-[#111111] text-sm mt-0.5">
                  Your October Monthly Timing Calendar Arrives
                </div>
                <p className="text-xs text-[var(--ink-soft)] mt-1 leading-relaxed">
                  Your complete month-at-a-glance guide with all favorable launch dates, money fortune windows, and caution periods calculated against your rising degree.
                </p>
              </div>
            </div>

            <div className="rounded-xl border border-[var(--line)] bg-white p-5 flex items-start gap-4 shadow-2xs">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#ffeda8] text-[#111111]">
                <Clock className="h-5 w-5" />
              </div>
              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-[#111111]">
                  Every Saturday Morning
                </div>
                <div className="font-extrabold text-[#111111] text-sm mt-0.5">
                  Your Weekly Timing Brief &amp; Hora Matrix
                </div>
                <p className="text-xs text-[var(--ink-soft)] mt-1 leading-relaxed">
                  Your 7-day tactical deep dive delivered before the week starts so you already know your best days to pitch, sign, talk money, and rest.
                </p>
              </div>
            </div>

            <div className="rounded-xl border border-[var(--line)] bg-white p-5 flex items-start gap-4 shadow-2xs">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-purple-100 text-purple-700">
                <Compass className="h-5 w-5" />
              </div>
              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-purple-700">
                  Direct Astrologer Access
                </div>
                <div className="font-extrabold text-[#111111] text-sm mt-0.5">
                  One Astrologer Who Knows Your Chart
                </div>
                <p className="text-xs text-[var(--ink-soft)] mt-1 leading-relaxed">
                  No more explaining your life from scratch. Nikita computes your transits with continuous context.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* ── Back to Astraeon CTA ──────────────────────────────────── */}
        <div className="mt-12 pt-8 border-t border-[var(--line)] flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link
            to="/"
            className="sales-btn w-full sm:w-auto text-sm font-bold shadow-sm hover:shadow-md"
          >
            <span>EXPLORE ASTRAEON →</span>
          </Link>
          <a
            href="mailto:nikita.astraeon@gmail.com"
            className="sales-btn-ghost w-full sm:w-auto text-sm font-medium"
          >
            <Mail className="h-4 w-4 text-[#da1884]" />
            <span>Questions? Email Nikita</span>
          </a>
        </div>
      </main>
    </div>
  );
}
