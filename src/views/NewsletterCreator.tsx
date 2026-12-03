"use client";
import { useState, useRef } from "react";
import { Download, Eye, FileText, ArrowLeft } from "lucide-react";
import { useNavigate } from "@/lib/router";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";
import { NewsletterData, defaultNewsletterData } from "@/types/newsletter";
import TransitsForm from "@/components/newsletter/TransitsForm";
import HoraForm from "@/components/newsletter/HoraForm";
import LuckyTimesForm from "@/components/newsletter/LuckyTimesForm";
import DosAndDontsForm from "@/components/newsletter/DosAndDontsForm";
import HoroscopesForm from "@/components/newsletter/HoroscopesForm";
import NewsletterPreview from "@/components/newsletter/NewsletterPreview";

const tabs = [
  { id: "transits", label: "Transits", icon: "☽" },
  { id: "hora", label: "Hora", icon: "☿" },
  { id: "lucky", label: "Lucky Times", icon: "★" },
  { id: "dos", label: "Do's & Don'ts", icon: "✦" },
  { id: "horoscopes", label: "Horoscopes", icon: "♈" },
];

const NewsletterCreator = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("transits");
  const [showPreview, setShowPreview] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [data, setData] = useState<NewsletterData>(defaultNewsletterData);
  const previewRef = useRef<HTMLDivElement>(null);

  const generatePDF = async () => {
    if (!previewRef.current) return;
    setIsGenerating(true);

    try {
      const pages = previewRef.current.children;
      const pdf = new jsPDF("p", "mm", "a4");
      const pdfWidth = 210;
      const pdfHeight = 297;

      for (let i = 0; i < pages.length; i++) {
        const page = pages[i] as HTMLElement;
        const canvas = await html2canvas(page, {
          scale: 2,
          backgroundColor: "#fafafa",
          useCORS: true,
          logging: false,
          windowWidth: 794,
        });

        const imgData = canvas.toDataURL("image/png");
        const imgWidth = pdfWidth;
        const imgHeight = (canvas.height * pdfWidth) / canvas.width;

        if (i > 0) pdf.addPage();
        pdf.addImage(imgData, "PNG", 0, 0, imgWidth, Math.min(imgHeight, pdfHeight));
      }

      const weekLabel = data.weekLabel || "newsletter";
      pdf.save(`the-astrael-${weekLabel.replace(/\s+/g, "-").toLowerCase()}.pdf`);
    } catch (error) {
      console.error("PDF generation failed:", error);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Top bar */}
      <div className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-6 md:px-12 py-4 bg-background/90 backdrop-blur-sm border-b border-border">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate("/")} className="text-muted-foreground hover:text-foreground transition-colors">
            <ArrowLeft size={18} />
          </button>
          <div>
            <h1 className="font-display text-xl font-semibold text-foreground">Newsletter Creator</h1>
            <p className="font-mono text-[9px] tracking-[0.2em] uppercase text-muted-foreground">Admin</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowPreview(!showPreview)}
            className="flex items-center gap-2 px-4 py-2 border border-border font-mono text-[10px] tracking-[0.15em] uppercase text-muted-foreground hover:text-foreground hover:border-foreground transition-colors"
          >
            {showPreview ? <FileText size={14} /> : <Eye size={14} />}
            {showPreview ? "Edit" : "Preview"}
          </button>
          <button
            onClick={generatePDF}
            disabled={isGenerating}
            className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground font-mono text-[10px] tracking-[0.15em] uppercase hover:opacity-80 transition-opacity disabled:opacity-50"
          >
            <Download size={14} />
            {isGenerating ? "Generating..." : "Download PDF"}
          </button>
        </div>
      </div>

      <div className="pt-20">
        {showPreview ? (
          <div className="py-8 flex justify-center overflow-auto">
            <div className="transform scale-[0.7] origin-top">
              <NewsletterPreview ref={previewRef} data={data} />
            </div>
          </div>
        ) : (
          <div className="max-w-3xl mx-auto px-6 py-8">
            {/* Tab navigation */}
            <div className="flex flex-wrap gap-1 mb-10 border border-border p-1">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex-1 flex items-center justify-center gap-2 py-3 font-mono text-[10px] tracking-[0.1em] uppercase transition-colors ${
                    activeTab === tab.id
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:text-foreground hover:bg-secondary"
                  }`}
                >
                  <span>{tab.icon}</span>
                  <span className="hidden sm:inline">{tab.label}</span>
                </button>
              ))}
            </div>

            {/* Active form */}
            {activeTab === "transits" && <TransitsForm data={data} onChange={setData} />}
            {activeTab === "hora" && <HoraForm data={data} onChange={setData} />}
            {activeTab === "lucky" && <LuckyTimesForm data={data} onChange={setData} />}
            {activeTab === "dos" && <DosAndDontsForm data={data} onChange={setData} />}
            {activeTab === "horoscopes" && <HoroscopesForm data={data} onChange={setData} />}

            {/* Navigation helpers */}
            <div className="flex justify-between mt-12 pt-6 border-t border-border">
              <button
                onClick={() => {
                  const idx = tabs.findIndex(t => t.id === activeTab);
                  if (idx > 0) setActiveTab(tabs[idx - 1].id);
                }}
                disabled={activeTab === tabs[0].id}
                className="font-mono text-[10px] tracking-[0.15em] uppercase text-muted-foreground hover:text-foreground transition-colors disabled:opacity-30"
              >
                ← Previous
              </button>
              <button
                onClick={() => {
                  const idx = tabs.findIndex(t => t.id === activeTab);
                  if (idx < tabs.length - 1) setActiveTab(tabs[idx + 1].id);
                  else setShowPreview(true);
                }}
                className="font-mono text-[10px] tracking-[0.15em] uppercase text-muted-foreground hover:text-foreground transition-colors"
              >
                {activeTab === tabs[tabs.length - 1].id ? "Preview →" : "Next →"}
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Hidden preview for PDF generation when in edit mode */}
      {!showPreview && (
        <div style={{ position: "absolute", left: "-9999px", top: 0 }}>
          <NewsletterPreview ref={previewRef} data={data} />
        </div>
      )}
    </div>
  );
};

export default NewsletterCreator;
