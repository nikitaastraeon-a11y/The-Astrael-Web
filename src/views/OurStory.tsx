"use client";
import { useAuth } from "@/contexts/AuthContext";
import { useRef, useState } from "react";
import ProtectedArt from "@/components/ProtectedArt";
import { motion } from "framer-motion";
import { Download, FileText, Loader2, Plus, X, Heart } from "lucide-react";
import OurStoryPoster, { type OurStoryConfig, type Milestone } from "@/components/ourstory/OurStoryPoster";
import { THEMES, TITLE_FONTS, type TitleFontId } from "@/lib/birthsky/themes";
import { downloadPng, downloadPdf } from "@/lib/birthsky/export";

let uid = 0;
const mk = (date: string, label: string): Milestone => ({ id: String(uid++), date, label });

const DEFAULT_MILESTONES: Milestone[] = [
  mk("2019-06-14", "The night we met"),
  mk("2019-09-02", "Our first date"),
  mk("2021-05-20", "We moved in together"),
  mk("2023-12-24", "You said yes"),
  mk("2025-10-11", "We got married"),
];

function sectionTitle(text: string) {
  return (
    <h2 className="al-panel-title">{text}</h2>
  );
}

export default function OurStory() {
  const { profile } = useAuth();
  const svgRef = useRef<SVGSVGElement>(null);

  const [title, setTitle] = useState("Our Story");
  const [couple, setCouple] = useState(profile?.full_name ?? "Ava & Noah");
  const [footer, setFooter] = useState("and the story is still being written");
  const [themeId, setThemeId] = useState("oxblood");
  const [font, setFont] = useState<TitleFontId>("serif");
  const [showMoon, setShowMoon] = useState(true);
  const [showSigns, setShowSigns] = useState(true);
  const [milestones, setMilestones] = useState<Milestone[]>(DEFAULT_MILESTONES);
  const [exporting, setExporting] = useState<"png" | "pdf" | null>(null);

  const config: OurStoryConfig = {
    title,
    couple,
    footer,
    themeId,
    font,
    milestones,
    showMoon,
    showSigns,
  };

  const setMilestone = (id: string, patch: Partial<Milestone>) =>
    setMilestones((ms) => ms.map((m) => (m.id === id ? { ...m, ...patch } : m)));
  const removeMilestone = (id: string) =>
    setMilestones((ms) => ms.filter((m) => m.id !== id));
  const addMilestone = () =>
    setMilestones((ms) => (ms.length >= 7 ? ms : [...ms, mk("", "")]));

  const doExport = async (kind: "png" | "pdf") => {
    if (!svgRef.current || exporting) return;
    setExporting(kind);
    try {
      const base = `our-story-${themeId}`;
      if (kind === "png") await downloadPng(svgRef.current, `${base}.png`);
      else await downloadPdf(svgRef.current, `${base}.pdf`);
    } finally {
      setExporting(null);
    }
  };

  const inputCls = "al-input";

  return (
    <div className="al-studio">
      <main>
        <header className="al-studio-head">
          <p className="al-eyebrow">Anniversary poster</p>
          <h1>Our story in the stars</h1>
          <p>
            Every date that mattered, with the real moon that shone that night.
            An anniversary keepsake computed for your two lives.
          </p>
        </header>

        <div className="grid lg:grid-cols-[minmax(0,1fr)_420px] gap-8 items-start">
          {/* preview */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="lg:sticky lg:top-24 min-w-0"
          >
            <div className="overflow-hidden border border-border max-w-[560px] mx-auto">
              <ProtectedArt><OurStoryPoster ref={svgRef} config={config} className="w-full h-auto" /></ProtectedArt>
            </div>
            <p className="text-center text-xs text-muted-foreground mt-3">
              Live preview with the real lunar phase of each date
            </p>
          </motion.div>

          {/* controls */}
          <div className="min-w-0">
            <section className="al-panel">
              {sectionTitle("Aesthetic")}
              <div className="grid grid-cols-2 gap-2.5">
                {THEMES.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    aria-pressed={themeId === t.id}
                    onClick={() => setThemeId(t.id)}
                    className={`flex flex-col text-left border bg-card p-2.5 transition-colors ${
                      themeId === t.id ? "border-foreground ring-1 ring-foreground" : "border-border hover:border-foreground/50"
                    }`}
                  >
                    <div
                      className="h-12 mb-2"
                      style={{ background: t.bgGradient ? `linear-gradient(180deg, ${t.bgGradient.join(",")})` : t.bg }}
                    />
                    <div className="text-sm font-semibold">{t.name}</div>
                  </button>
                ))}
              </div>
            </section>

            <section id="dates" className="al-panel scroll-mt-24">
              {sectionTitle("Milestones")}
              <div className="space-y-4">
                {milestones.map((m, i) => (
                  <div key={m.id} className="border border-border bg-background p-3">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-semibold">Moment {i + 1}</span>
                      {milestones.length > 1 && (
                        <button type="button" onClick={() => removeMilestone(m.id)} aria-label={`Remove moment ${i + 1}`} className="text-muted-foreground hover:text-foreground">
                          <X className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                    <div className="space-y-2">
                      <input
                        type="date"
                        aria-label={`Milestone ${i + 1} date`}
                        value={m.date}
                        onChange={(e) => setMilestone(m.id, { date: e.target.value })}
                        className={inputCls}
                      />
                      <input
                        value={m.label}
                        onChange={(e) => setMilestone(m.id, { label: e.target.value })}
                        maxLength={32}
                        placeholder="The night we met"
                        className={inputCls}
                      />
                    </div>
                  </div>
                ))}
                {milestones.length < 7 && (
                  <button
                    type="button"
                    onClick={addMilestone}
                    className="al-btn al-ghost al-sm"
                  >
                    <Plus className="w-4 h-4" /> Add a moment
                  </button>
                )}
              </div>
            </section>

            <section className="al-panel">
              {sectionTitle("Node style")}
              <div className="border-t border-border">
                <label className="flex items-center justify-between gap-3 border-b border-border py-2.5 cursor-pointer">
                  <span>
                    <span className="block text-sm font-medium">Real moon phase markers</span>
                    <span className="block text-xs text-muted-foreground">The exact moon that shone each night</span>
                  </span>
                  <input type="checkbox" checked={showMoon} onChange={(e) => setShowMoon(e.target.checked)} className="h-4 w-4 accent-foreground shrink-0" />
                </label>
                <label className="flex items-center justify-between gap-3 border-b border-border py-2.5 cursor-pointer">
                  <span>
                    <span className="block text-sm font-medium">Show the astrology line</span>
                    <span className="block text-xs text-muted-foreground">Phase name and the sign the Moon was in</span>
                  </span>
                  <input type="checkbox" checked={showSigns} onChange={(e) => setShowSigns(e.target.checked)} className="h-4 w-4 accent-foreground shrink-0" />
                </label>
              </div>
            </section>

            <section className="al-panel">
              {sectionTitle("Your words")}
              <div className="space-y-4">
                <label className="block">
                  <span className="al-label mb-1.5">Headline</span>
                  <input value={title} onChange={(e) => setTitle(e.target.value)} maxLength={28} className={inputCls} />
                </label>
                <label className="block">
                  <span className="al-label mb-1.5 !flex items-center gap-1">
                    <Heart className="w-3 h-3" /> Couple
                  </span>
                  <input value={couple} onChange={(e) => setCouple(e.target.value)} maxLength={30} className={inputCls} />
                </label>
                <label className="block">
                  <span className="al-label mb-1.5">Closing line</span>
                  <input value={footer} onChange={(e) => setFooter(e.target.value)} maxLength={46} className={inputCls} />
                </label>
                <div>
                  <span className="al-label mb-1.5">Headline lettering</span>
                  <div className="grid grid-cols-4 gap-2">
                    {TITLE_FONTS.map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        aria-pressed={font === f.id}
                        onClick={() => setFont(f.id)}
                        className={`border bg-card px-1 py-2 transition-colors ${
                          font === f.id ? "border-foreground ring-1 ring-foreground" : "border-border hover:border-foreground/50"
                        }`}
                      >
                        <span style={{ fontFamily: f.css }} className="block text-base leading-none">Aa</span>
                        <span className="block text-[11px] text-muted-foreground mt-1">{f.name}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </section>

            <section className="al-panel space-y-3">
              {sectionTitle("Take it home")}
              <button
                type="button"
                onClick={() => doExport("png")}
                disabled={exporting !== null}
                className="al-btn w-full"
              >
                {exporting === "png" ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
                Download poster (PNG, 3000 px)
              </button>
              <button
                type="button"
                onClick={() => doExport("pdf")}
                disabled={exporting !== null}
                className="al-btn al-ghost w-full"
              >
                {exporting === "pdf" ? <Loader2 className="w-4 h-4 animate-spin" /> : <FileText className="w-4 h-4" />}
                Print ready PDF (45 × 60 cm)
              </button>
              <p className="text-center text-xs text-muted-foreground">
                Rendered in your browser. Nothing is uploaded anywhere.
              </p>
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}
