"use client";
import React, { useState, useRef } from "react";
import { unlockArtwork } from "@/lib/commerce";
import {
  HumanDesignChartData,
  CENTER_MEANINGS,
  GATE_NAMES,
} from "@/components/humandesign/humanDesignData";
import { HumanDesignBodyGraph } from "@/components/humandesign/HumanDesignBodyGraph";
import {
  HumanDesignFloatingTooltip,
  HumanDesignDockedInspector,
} from "@/components/humandesign/HumanDesignInspector";
import { HumanDesignControls } from "@/components/humandesign/HumanDesignControls";
import {
  Sparkles,
  Layers,
  BookOpen,
  Info,
  Maximize2,
  Table,
  Eye,
  Sliders,
  Check,
  Copy,
  Download,
} from "lucide-react";
import { calculateHumanDesign, exampleChart } from "@/lib/humanDesign";
import { resolveUtcOffsetHours } from "@/lib/birthsky/geocode";
import { useAuth } from "@/contexts/AuthContext";

/** Local wall-clock birth time in an IANA time zone, as a UTC instant. */
function birthUtc(date: string, time: string, timeZone: string): Date {
  const offsetHours = resolveUtcOffsetHours(date, time, timeZone);
  const [y, m, d] = date.split("-").map(Number);
  const [hh, mm] = time.split(":").map(Number);
  return new Date(Date.UTC(y, m - 1, d, hh, mm) - offsetHours * 3600000);
}

export default function HumanDesignStudio() {
  const { profile } = useAuth();
  // Start from the visitor's saved birth details; otherwise show a labelled example chart.
  const [currentChart, setCurrentChart] = useState<HumanDesignChartData>(() => {
    const b = profile?.birth;
    if (profile && b?.timezone) {
      try {
        return calculateHumanDesign(birthUtc(b.date, b.time, b.timezone), {
          id: "mine", name: profile.full_name, birthDate: b.date, birthTime: b.time, birthPlace: b.city, lat: b.lat, lng: b.lng, timezone: b.timezone,
        });
      } catch { /* fall through to the example */ }
    }
    return exampleChart("ra_uru_hu")!;
  });
  const [formError, setFormError] = useState("");
  const [selectedCenter, setSelectedCenter] = useState<string | null>("Throat");
  const [selectedGate, setSelectedGate] = useState<number | null>(null);

  // Floating tooltip state
  const [tooltipState, setTooltipState] = useState<{
    visible: boolean;
    x: number;
    y: number;
    hoverType: "center" | "gate" | null;
    hoverId: string | number | null;
  }>({
    visible: false,
    x: 0,
    y: 0,
    hoverType: null,
    hoverId: null,
  });

  // Active view tab in bottom/side reading panel
  const [activeTab, setActiveTab] = useState<"reading" | "centers" | "gates" | "cross">("reading");
  const [isCalculating, setIsCalculating] = useState(false);
  const svgRef = useRef<SVGSVGElement | null>(null);

  // ── Hover Handlers ──
  const handleHoverCenter = (e: React.MouseEvent, centerName: string) => {
    setTooltipState({
      visible: true,
      x: e.clientX,
      y: e.clientY,
      hoverType: "center",
      hoverId: centerName,
    });
  };

  const handleHoverGate = (e: React.MouseEvent, gateNum: number) => {
    setTooltipState({
      visible: true,
      x: e.clientX,
      y: e.clientY,
      hoverType: "gate",
      hoverId: gateNum,
    });
  };

  const handleMouseLeave = () => {
    setTooltipState((prev) => ({ ...prev, visible: false }));
  };

  const handleClickCenter = (centerName: string) => {
    setSelectedCenter(centerName);
    setSelectedGate(null);
  };

  const handleClickGate = (gateNum: number) => {
    setSelectedGate(gateNum);
    const gateInfo = GATE_NAMES[gateNum];
    if (gateInfo) {
      setSelectedCenter(gateInfo.center);
    }
  };

  // ── Preset Selector ──
  const handleSelectPreset = (presetId: string) => {
    const preset = exampleChart(presetId);
    if (preset) {
      setCurrentChart(preset);
      setSelectedCenter(preset.definedCenters[0] || "Throat");
      setSelectedGate(null);
    }
  };

  // ── Generate Custom Chart ──
  const handleGenerateCustom = async (formData: {
    name: string;
    birthDate: string;
    birthTime: string;
    birthPlace: string;
    lat?: number;
    lng?: number;
    timezone?: string;
  }) => {
    setIsCalculating(true);
    setFormError("");
    try {
      // Calculated in the browser from the site's ephemeris (lib/humanDesign.ts).
      if (!formData.timezone) {
        setFormError("Choose the birth place from the list, so the birth time can be read in its local time zone.");
        return;
      }
      setCurrentChart(calculateHumanDesign(birthUtc(formData.birthDate, formData.birthTime, formData.timezone), {
        id: `custom_${Date.now()}`, name: formData.name.trim() || "Your chart", birthDate: formData.birthDate, birthTime: formData.birthTime,
        birthPlace: formData.birthPlace, lat: formData.lat, lng: formData.lng, timezone: formData.timezone,
      }));
    } finally {
      setIsCalculating(false);
    }
  };

  // ── Export SVG ──
  const handleExportSVG = async () => {
    const svgEl = document.getElementById("astraeon-human-design-svg");
    if (!svgEl) return;
    const svgData = new XMLSerializer().serializeToString(svgEl);
    if (!(await unlockArtwork(svgData))) return;
    const svgBlob = new Blob([svgData], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(svgBlob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `the-astrael-bodygraph-${currentChart.name.toLowerCase().replace(/\s+/g, "-")}.svg`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // ── Export High-Resolution PNG ──
  const handleExportPNG = async () => {
    const svgEl = document.getElementById("astraeon-human-design-svg");
    if (!svgEl) return;
    const svgData = new XMLSerializer().serializeToString(svgEl);
    if (!(await unlockArtwork(svgData))) return;
    const svgBlob = new Blob([svgData], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(svgBlob);

    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement("canvas");
      // High-res export (2x scale: 1600 x 2040)
      canvas.width = 1600;
      canvas.height = 2040;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.fillStyle = "#203452";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, 1600, 2040);
        const pngUrl = canvas.toDataURL("image/png");
        const a = document.createElement("a");
        a.href = pngUrl;
        a.download = `the-astrael-bodygraph-${currentChart.name.toLowerCase().replace(/\s+/g, "-")}.png`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
      }
      URL.revokeObjectURL(url);
    };
    img.src = url;
  };

  // ── Export PDF / Print ──
  const handleExportPDF = () => {
    const printWindow = window.open("", "_blank");
    if (!printWindow) return;
    const svgEl = document.getElementById("astraeon-human-design-svg");
    const svgHtml = svgEl ? svgEl.outerHTML : "";

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Human Design BodyGraph • ${currentChart.name}</title>
          <style>
            @page { size: A4 portrait; margin: 0; }
            body { margin: 0; background: #203452; display: flex; align-items: center; justify-content: center; height: 100vh; overflow: hidden; }
            svg { width: 100%; height: 100%; max-height: 98vh; }
          </style>
        </head>
        <body>
          ${svgHtml}
          <script>
            window.onload = function() {
              window.print();
            };
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  // ── Copy Chart JSON ──
  const handleCopyJSON = () => {
    navigator.clipboard.writeText(JSON.stringify(currentChart, null, 2));
  };

  return (
    <div className="al-studio">
      <header className="al-studio-head">
        <p className="al-eyebrow">Human Design</p>
        <h1>Your bodygraph</h1>
        <p>
          Enter a birth date, time and place to draw the bodygraph. Hover any center or gate to see
          what it means, or pick a center to read it in full.
        </p>
      </header>

      <div className="al-studio-grid al-three">
        {/* Controls */}
        <HumanDesignControls
          currentData={currentChart}
          onSelectPreset={handleSelectPreset}
          onGenerateCustom={handleGenerateCustom}
          onExportSVG={handleExportSVG}
          onExportPNG={handleExportPNG}
          onExportPDF={handleExportPDF}
          onCopyJSON={handleCopyJSON}
          isCalculating={isCalculating}
          error={formError}
        />

        {/* Bodygraph */}
        <section className="min-w-0" aria-label="Bodygraph">
          <div className="al-canvas select-none">
            <div className="w-full max-w-[560px] mx-auto">
              <HumanDesignBodyGraph
                data={currentChart}
                selectedCenter={selectedCenter}
                selectedGate={selectedGate}
                onHoverCenter={handleHoverCenter}
                onHoverGate={handleHoverGate}
                onMouseLeave={handleMouseLeave}
                onClickCenter={handleClickCenter}
                onClickGate={handleClickGate}
                svgRef={svgRef}
              />
            </div>
          </div>
          <p className="mt-3 text-sm text-muted-foreground">
            Hover any center or gate to see its meaning. Black gates are conscious (personality),
            red gates are unconscious (design).
          </p>
        </section>

        {/* Reading inspector */}
        <aside className="min-w-0">
          <HumanDesignDockedInspector
            selectedCenter={selectedCenter}
            selectedGate={selectedGate}
            data={currentChart}
            onSelectCenter={setSelectedCenter}
            onClose={() => setSelectedCenter(null)}
          />
        </aside>
      </div>

      {/* Floating On-Hover Tooltip */}
      <HumanDesignFloatingTooltip
        visible={tooltipState.visible}
        x={tooltipState.x}
        y={tooltipState.y}
        hoverType={tooltipState.hoverType}
        hoverId={tooltipState.hoverId}
        data={currentChart}
      />
    </div>
  );
}

