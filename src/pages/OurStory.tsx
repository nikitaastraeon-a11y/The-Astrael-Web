import { useRef, useState } from "react";
import ProtectedArt from "@/components/ProtectedArt";
import { motion } from "framer-motion";
import { Download, FileText, Loader2, Plus, X, Heart } from "lucide-react";
import Navbar from "@/components/Navbar";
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
    <h3 className="font-mono text-[11px] tracking-[0.3em] uppercase text-muted-foreground mb-3">
      {text}
    </h3>
  );
}

export default function OurStory() {
  const svgRef = useRef<SVGSVGElement>(null);

  const [title, setTitle] = useState("Our Story");
  const [couple, setCouple] = useState("Ava & Noah");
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

  const inputCls =
    "w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-foreground/40";

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navbar />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 pt-28 pb-24">
        <div className="text-center mb-12">
          <p className="font-mono text-[11px] tracking-[0.4em] uppercase text-muted-foreground mb-4">
            The Astrael Studio
          </p>
          <h1 className="font-display text-4xl sm:text-5xl md:text-6xl font-medium">Our Story in the Stars</h1>
          <p className="mt-4 text-muted-foreground max-w-xl mx-auto text-sm sm:text-base">
            Every date that mattered, with the real moon that shone that night.
            An anniversary keepsake computed for your two lives.
          </p>
        </div>

        <div className="grid lg:grid-cols-[minmax(0,1fr)_420px] gap-10 items-start">
          {/* preview */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="lg:sticky lg:top-24"
          >
            <div className="rounded-lg overflow-hidden border border-border shadow-2xl max-w-[560px] mx-auto">
              <ProtectedArt><OurStoryPoster ref={svgRef} config={config} className="w-full h-auto" /></ProtectedArt>
            </div>
            <p className="text-center font-mono text-[10px] tracking-[0.25em] uppercase text-muted-foreground mt-4">
              Live preview · real lunar phases · rendered in your browser
            </p>
          </motion.div>

          {/* controls */}
          <div className="space-y-8">
            <section>
              {sectionTitle("Aesthetic")}
              <div className="grid grid-cols-2 gap-3">
                {THEMES.map((t) => (
                  <button
                    key={t.id}
                    onClick={() => setThemeId(t.id)}
                    className={`text-left rounded-lg border p-3 transition-all ${
                      themeId === t.id ? "border-foreground shadow-md" : "border-border hover:border-foreground/40"
                    }`}
                  >
                    <div
                      className="h-12 rounded-md mb-2"
                      style={{ background: t.bgGradient ? `linear-gradient(180deg, ${t.bgGradient.join(",")})` : t.bg }}
                    />
                    <div className="text-sm font-medium">{t.name}</div>
                  </button>
                ))}
              </div>
            </section>

            <section>
              {sectionTitle("Milestones")}
              <div className="space-y-3">
                {milestones.map((m, i) => (
                  <div key={m.id} className="rounded-lg border border-border p-3">
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-mono text-[10px] tracking-[0.25em] uppercase text-muted-foreground">
                        Moment {i + 1}
                      </span>
                      {milestones.length > 1 && (
                        <button onClick={() => removeMilestone(m.id)} className="text-muted-foreground hover:text-foreground">
                          <X className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                    <div className="space-y-2">
                      <input
                        type="date"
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
                    onClick={addMilestone}
                    className="w-full flex items-center justify-center gap-2 rounded-md border border-dashed border-border py-2.5 text-sm text-muted-foreground hover:border-foreground/50 hover:text-foreground transition-colors"
                  >
                    <Plus className="w-4 h-4" /> Add a moment
                  </button>
                )}
              </div>
            </section>

            <section>
              {sectionTitle("Node style")}
              <div className="space-y-2">
                <label className="flex items-center justify-between gap-3 rounded-md border border-border px-3 py-2.5 cursor-pointer hover:border-foreground/40 transition-colors">
                  <span>
                    <span className="block text-sm">Real moon phase markers</span>
                    <span className="block text-[11px] text-muted-foreground">The exact moon that shone each night</span>
                  </span>
                  <input type="checkbox" checked={showMoon} onChange={(e) => setShowMoon(e.target.checked)} className="h-4 w-4 accent-current shrink-0" />
                </label>
                <label className="flex items-center justify-between gap-3 rounded-md border border-border px-3 py-2.5 cursor-pointer hover:border-foreground/40 transition-colors">
                  <span>
                    <span className="block text-sm">Show the astrology line</span>
                    <span className="block text-[11px] text-muted-foreground">Phase name and the sign the Moon was in</span>
                  </span>
                  <input type="checkbox" checked={showSigns} onChange={(e) => setShowSigns(e.target.checked)} className="h-4 w-4 accent-current shrink-0" />
                </label>
              </div>
            </section>

            <section>
              {sectionTitle("Your words")}
              <div className="space-y-3">
                <label className="block">
                  <span className="text-xs text-muted-foreground">Headline</span>
                  <input value={title} onChange={(e) => setTitle(e.target.value)} maxLength={28} className={inputCls} />
                </label>
                <label className="block">
                  <span className="text-xs text-muted-foreground flex items-center gap-1">
                    <Heart className="w-3 h-3" /> Couple
                  </span>
                  <input value={couple} onChange={(e) => setCouple(e.target.value)} maxLength={30} className={inputCls} />
                </label>
                <label className="block">
                  <span className="text-xs text-muted-foreground">Closing line</span>
                  <input value={footer} onChange={(e) => setFooter(e.target.value)} maxLength={46} className={inputCls} />
                </label>
                <div>
                  <span className="text-xs text-muted-foreground">Headline lettering</span>
                  <div className="grid grid-cols-4 gap-2 mt-1">
                    {TITLE_FONTS.map((f) => (
                      <button
                        key={f.id}
                        onClick={() => setFont(f.id)}
                        className={`rounded-md border px-1 py-2 transition-all ${
                          font === f.id ? "border-foreground shadow-sm" : "border-border hover:border-foreground/40"
                        }`}
                      >
                        <span style={{ fontFamily: f.css }} className="block text-base leading-none">Aa</span>
                        <span className="block text-[10px] text-muted-foreground mt-1">{f.name}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </section>

            <section className="pt-2 space-y-3">
              <button
                onClick={() => doExport("png")}
                disabled={exporting !== null}
                className="w-full flex items-center justify-center gap-2 rounded-md bg-foreground text-background py-3 text-sm font-medium hover:opacity-90 transition-opacity disabled:opacity-50"
              >
                {exporting === "png" ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
                Download poster PNG · 3000 px
              </button>
              <button
                onClick={() => doExport("pdf")}
                disabled={exporting !== null}
                className="w-full flex items-center justify-center gap-2 rounded-md border border-border py-3 text-sm hover:border-foreground/50 transition-colors disabled:opacity-50"
              >
                {exporting === "pdf" ? <Loader2 className="w-4 h-4 animate-spin" /> : <FileText className="w-4 h-4" />}
                Print ready PDF · 45 × 60 cm
              </button>
              <p className="text-center text-[11px] text-muted-foreground">
                Rendered in your browser. Nothing is uploaded anywhere.
              </p>
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}
