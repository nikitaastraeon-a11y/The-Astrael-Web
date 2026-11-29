import { forwardRef } from "react";
import { NewsletterData } from "@/types/newsletter";

const zodiacSymbols: Record<string, string> = {
  Aries: "♈", Taurus: "♉", Gemini: "♊", Cancer: "♋", Leo: "♌", Virgo: "♍",
  Libra: "♎", Scorpio: "♏", Sagittarius: "♐", Capricorn: "♑", Aquarius: "♒", Pisces: "♓",
};

interface Props {
  data: NewsletterData;
}

const NewsletterPreview = forwardRef<HTMLDivElement, Props>(({ data }, ref) => {
  const c = {
    bg: "#fafafa",
    surface: "#ffffff",
    surfaceAlt: "#f5f4f7",
    text: "#1f1d2b",
    textSecondary: "#4a4760",
    textMuted: "#8a8694",
    border: "#e8e6ef",
    borderLight: "#f0eff4",
    accent: "#33303f",
    accentGold: "#9b8a5e",
    success: "#2d7a5f",
    danger: "#b54a4a",
  };

  const page: React.CSSProperties = {
    width: "794px",
    minHeight: "1123px",
    padding: "56px 60px",
    background: c.bg,
    color: c.text,
    fontFamily: "'Inter', sans-serif",
    position: "relative",
    overflow: "hidden",
    pageBreakAfter: "always",
    boxSizing: "border-box",
  };

  const heading: React.CSSProperties = {
    fontFamily: "'Cormorant Garamond', serif",
    fontSize: "38px",
    fontWeight: 300,
    letterSpacing: "0.03em",
    color: c.accent,
    marginBottom: "6px",
  };

  const subtitle: React.CSSProperties = {
    fontFamily: "'Space Mono', monospace",
    fontSize: "9px",
    letterSpacing: "0.3em",
    textTransform: "uppercase",
    color: c.textMuted,
    marginBottom: "28px",
  };

  const sectionLabel: React.CSSProperties = {
    fontFamily: "'Space Mono', monospace",
    fontSize: "10px",
    letterSpacing: "0.25em",
    textTransform: "uppercase",
    color: c.textMuted,
    marginBottom: "18px",
    paddingBottom: "8px",
    borderBottom: `1px solid ${c.border}`,
  };

  const body: React.CSSProperties = {
    fontSize: "12.5px",
    lineHeight: "1.8",
    color: c.textSecondary,
  };

  const StarDivider = () => (
    <div style={{ textAlign: "center", color: c.textMuted, fontSize: "10px", letterSpacing: "0.5em", margin: "0 0 14px" }}>
      ✦ · ✦ · ✦
    </div>
  );

  const PageFooter = () => (
    <div style={{ position: "absolute", bottom: "30px", left: "60px", right: "60px", display: "flex", justifyContent: "space-between", alignItems: "center", borderTop: `1px solid ${c.border}`, paddingTop: "12px" }}>
      <span style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: "14px", color: c.accent, fontWeight: 300 }}>The Astrael</span>
      <span style={{ fontFamily: "'Space Mono', monospace", fontSize: "7px", color: c.textMuted, letterSpacing: "0.2em" }}>THE COSMOS SPEAKS · YOU LISTEN</span>
    </div>
  );

  const GeometricBackground = () => (
    <div style={{
      position: "absolute", inset: 0, opacity: 0.35,
      backgroundImage: `linear-gradient(${c.border} 1px, transparent 1px), linear-gradient(90deg, ${c.border} 1px, transparent 1px)`,
      backgroundSize: "80px 80px",
    }} />
  );

  return (
    <div ref={ref} style={{ display: "flex", flexDirection: "column", gap: "2px" }}>

      {/* PAGE 1 — Cover + Transits */}
      <div style={page}>
        <GeometricBackground />
        <div style={{ position: "relative", zIndex: 1 }}>
          <div style={{ textAlign: "center", marginBottom: "44px" }}>
            <StarDivider />
            <h1 style={{ ...heading, fontSize: "48px", marginBottom: "10px" }}>The Astrael</h1>
            <p style={subtitle}>Weekly Cosmic Newsletter</p>
            {data.weekLabel && (
              <p style={{ fontFamily: "'Space Mono', monospace", fontSize: "10px", color: c.textSecondary, letterSpacing: "0.15em" }}>{data.weekLabel}</p>
            )}
          </div>

          <p style={sectionLabel}>☽ Planetary Transits</p>
          <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
            {data.transits.filter(t => t.planet).map((t, i) => (
              <div key={i} style={{ border: `1px solid ${c.border}`, padding: "18px 22px", background: c.surface }}>
                <div style={{ marginBottom: "8px" }}>
                  <span style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: "20px", fontWeight: 500, color: c.accent }}>
                    {t.planet} → {t.sign}
                  </span>
                </div>
                <div style={{ display: "flex", gap: "24px", marginBottom: t.description ? "10px" : "0" }}>
                  <span style={{ fontFamily: "'Space Mono', monospace", fontSize: "9px", color: c.textMuted, letterSpacing: "0.12em" }}>
                    EST: {t.dateEst} {t.timeEst}
                  </span>
                  <span style={{ fontFamily: "'Space Mono', monospace", fontSize: "9px", color: c.textMuted, letterSpacing: "0.12em" }}>
                    IST: {t.dateIst} {t.timeIst}
                  </span>
                </div>
                {t.description && <p style={body}>{t.description}</p>}
              </div>
            ))}
          </div>

          {data.timezoneGuide && (
            <div style={{ marginTop: "28px" }}>
              <p style={sectionLabel}>Timezone Guide</p>
              <p style={body}>{data.timezoneGuide}</p>
            </div>
          )}
        </div>
        <PageFooter />
      </div>

      {/* PAGE 2 — Hora */}
      <div style={page}>
        <GeometricBackground />
        <div style={{ position: "relative", zIndex: 1 }}>
          <div style={{ textAlign: "center", marginBottom: "36px" }}>
            <StarDivider />
            <h1 style={heading}>Hora</h1>
            <p style={subtitle}>Planetary Hours Guide</p>
          </div>

          <p style={sectionLabel}>☿ Hora Timings</p>
          <table style={{ width: "100%", borderCollapse: "collapse", background: c.surface }}>
            <thead>
              <tr>
                {["Time", "Planet", "Significance"].map(h => (
                  <th key={h} style={{
                    fontFamily: "'Space Mono', monospace", fontSize: "9px", letterSpacing: "0.2em",
                    textTransform: "uppercase", color: c.textMuted, padding: "12px 16px",
                    textAlign: "left", borderBottom: `2px solid ${c.border}`,
                    background: c.surfaceAlt,
                  }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data.horaEntries.filter(h => h.planet).map((entry, i) => (
                <tr key={i} style={{ background: i % 2 === 0 ? c.surface : c.surfaceAlt }}>
                  <td style={{ ...body, padding: "12px 16px", borderBottom: `1px solid ${c.borderLight}` }}>{entry.time}</td>
                  <td style={{ ...body, padding: "12px 16px", borderBottom: `1px solid ${c.borderLight}`, color: c.accent, fontWeight: 600 }}>{entry.planet}</td>
                  <td style={{ ...body, padding: "12px 16px", borderBottom: `1px solid ${c.borderLight}` }}>{entry.significance}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <PageFooter />
      </div>

      {/* PAGE 3 — Lucky Times */}
      <div style={page}>
        <GeometricBackground />
        <div style={{ position: "relative", zIndex: 1 }}>
          <div style={{ textAlign: "center", marginBottom: "36px" }}>
            <StarDivider />
            <h1 style={heading}>Lucky Times & Events</h1>
            <p style={subtitle}>Auspicious Moments This Week</p>
          </div>

          <p style={sectionLabel}>★ Lucky Times</p>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
            {data.luckyTimes.filter(l => l.category).map((entry, i) => (
              <div key={i} style={{ border: `1px solid ${c.border}`, padding: "20px", background: c.surface }}>
                <p style={{ fontFamily: "'Space Mono', monospace", fontSize: "9px", color: c.textMuted, letterSpacing: "0.2em", textTransform: "uppercase", marginBottom: "8px" }}>
                  {entry.category}
                </p>
                <p style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: "22px", fontWeight: 500, color: c.accent, marginBottom: "10px" }}>
                  {entry.time}
                </p>
                {entry.description && <p style={body}>{entry.description}</p>}
              </div>
            ))}
          </div>
        </div>
        <PageFooter />
      </div>

      {/* PAGE 4 — Dos & Don'ts */}
      <div style={page}>
        <GeometricBackground />
        <div style={{ position: "relative", zIndex: 1 }}>
          <div style={{ textAlign: "center", marginBottom: "36px" }}>
            <StarDivider />
            <h1 style={heading}>Weekly Guidance</h1>
            <p style={subtitle}>Do's, Don'ts & Motivation</p>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "28px", marginBottom: "36px" }}>
            <div style={{ background: c.surface, border: `1px solid ${c.border}`, padding: "22px" }}>
              <p style={sectionLabel}>✓ Do's</p>
              <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
                {data.dosAndDonts.dos.filter(Boolean).map((item, i) => (
                  <li key={i} style={{ ...body, padding: "9px 0", borderBottom: `1px solid ${c.borderLight}`, display: "flex", gap: "10px", alignItems: "flex-start" }}>
                    <span style={{ color: c.success, fontWeight: 700, fontSize: "14px", lineHeight: "1.5" }}>✓</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div style={{ background: c.surface, border: `1px solid ${c.border}`, padding: "22px" }}>
              <p style={sectionLabel}>✕ Don'ts</p>
              <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
                {data.dosAndDonts.donts.filter(Boolean).map((item, i) => (
                  <li key={i} style={{ ...body, padding: "9px 0", borderBottom: `1px solid ${c.borderLight}`, display: "flex", gap: "10px", alignItems: "flex-start" }}>
                    <span style={{ color: c.danger, fontWeight: 700, fontSize: "14px", lineHeight: "1.5" }}>✕</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {data.dosAndDonts.motivation && (
            <div style={{ borderTop: `1px solid ${c.border}`, paddingTop: "28px", textAlign: "center" }}>
              <p style={{ fontFamily: "'Space Mono', monospace", fontSize: "9px", color: c.textMuted, letterSpacing: "0.3em", textTransform: "uppercase", marginBottom: "14px" }}>
                ✦ Weekly Motivation
              </p>
              <p style={{
                fontFamily: "'Cormorant Garamond', serif", fontSize: "24px", fontWeight: 300,
                fontStyle: "italic", color: c.accent, lineHeight: "1.6", maxWidth: "500px", margin: "0 auto",
              }}>
                "{data.dosAndDonts.motivation}"
              </p>
            </div>
          )}
        </div>
        <PageFooter />
      </div>

      {/* PAGE 5 — Horoscopes (first 6) */}
      <div style={page}>
        <GeometricBackground />
        <div style={{ position: "relative", zIndex: 1 }}>
          <div style={{ textAlign: "center", marginBottom: "36px" }}>
            <StarDivider />
            <h1 style={heading}>Weekly Horoscopes</h1>
            <p style={subtitle}>For All Zodiac Signs</p>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
            {data.signHoroscopes.filter(s => s.horoscope).slice(0, 6).map((entry) => (
              <div key={entry.sign} style={{ border: `1px solid ${c.border}`, padding: "18px", background: c.surface }}>
                <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "10px" }}>
                  <span style={{ fontSize: "20px", color: c.accent }}>{zodiacSymbols[entry.sign]}</span>
                  <span style={{ fontFamily: "'Space Mono', monospace", fontSize: "10px", letterSpacing: "0.15em", textTransform: "uppercase", color: c.accent, fontWeight: 700 }}>
                    {entry.sign}
                  </span>
                </div>
                <p style={{ ...body, fontSize: "11.5px" }}>{entry.horoscope}</p>
              </div>
            ))}
          </div>
        </div>
        <PageFooter />
      </div>

      {/* PAGE 6 — Horoscopes (last 6) */}
      <div style={page}>
        <GeometricBackground />
        <div style={{ position: "relative", zIndex: 1 }}>
          <div style={{ textAlign: "center", marginBottom: "36px" }}>
            <StarDivider />
            <h1 style={heading}>Weekly Horoscopes</h1>
            <p style={subtitle}>Continued</p>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
            {data.signHoroscopes.filter(s => s.horoscope).slice(6, 12).map((entry) => (
              <div key={entry.sign} style={{ border: `1px solid ${c.border}`, padding: "18px", background: c.surface }}>
                <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "10px" }}>
                  <span style={{ fontSize: "20px", color: c.accent }}>{zodiacSymbols[entry.sign]}</span>
                  <span style={{ fontFamily: "'Space Mono', monospace", fontSize: "10px", letterSpacing: "0.15em", textTransform: "uppercase", color: c.accent, fontWeight: 700 }}>
                    {entry.sign}
                  </span>
                </div>
                <p style={{ ...body, fontSize: "11.5px" }}>{entry.horoscope}</p>
              </div>
            ))}
          </div>

          <div style={{ textAlign: "center", marginTop: "48px", borderTop: `1px solid ${c.border}`, paddingTop: "24px" }}>
            <p style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: "24px", color: c.accent, fontWeight: 300 }}>The Astrael</p>
            <p style={{ fontFamily: "'Space Mono', monospace", fontSize: "8px", color: c.textMuted, letterSpacing: "0.25em", marginTop: "6px" }}>
              THE COSMOS SPEAKS · YOU LISTEN
            </p>
          </div>
        </div>
      </div>
    </div>
  );
});

NewsletterPreview.displayName = "NewsletterPreview";

export default NewsletterPreview;
