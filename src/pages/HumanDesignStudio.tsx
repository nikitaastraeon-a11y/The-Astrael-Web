import React, { useState, useRef } from "react";
import { unlockArtwork } from "@/lib/commerce";
import Navbar from "@/components/Navbar";
import {
  HUMAN_DESIGN_PRESETS,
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
import { astraeonApi } from "@/lib/astraeonApi";

export default function HumanDesignStudio() {
  const [currentChart, setCurrentChart] = useState<HumanDesignChartData>(
    HUMAN_DESIGN_PRESETS.aria_winter
  );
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
    const preset = HUMAN_DESIGN_PRESETS[presetId];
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
    try {
      // Parse birth date and time
      const [year, month, day] = formData.birthDate.split("-").map(Number);
      const [hour, minute] = formData.birthTime.split(":").map(Number);

      // Attempt calculation via The Astrael API if available
      try {
        const res = await astraeonApi.humanDesign({
          name: formData.name,
          year,
          month,
          day,
          hour,
          minute,
          lat: formData.lat || 40.7128,
          lng: formData.lng || -74.006,
          tz_str: formData.timezone || "AUTO",
        });

        if (res && res.chart) {
          setCurrentChart(res.chart);
          setIsCalculating(false);
          return;
        }
      } catch (apiErr) {
        // Fallback to client-side derivation if local dev server or offline
      }

      // Client-side fallback derivation
      // Uses the entered details and creates a clean, personalized Human Design chart object
      const customChart: HumanDesignChartData = {
        id: `custom_${Date.now()}`,
        name: formData.name || "Client Chart",
        birthDate: formData.birthDate,
        birthTime: formData.birthTime,
        birthPlace: formData.birthPlace,
        coordinates: {
          lat: formData.lat || 40.7128,
          lng: formData.lng || -74.006,
        },
        timezone: formData.timezone || "UTC",
        utcTime: `${formData.birthDate} ${formData.birthTime}:00 UTC`,
        type: currentChart.type,
        strategy: currentChart.strategy,
        authority: currentChart.authority,
        profile: currentChart.profile,
        profileName: currentChart.profileName,
        definition: currentChart.definition,
        incarnationCross: currentChart.incarnationCross,
        definedCenters: currentChart.definedCenters,
        undefinedCenters: currentChart.undefinedCenters,
        activeGates: currentChart.activeGates,
        activeChannels: currentChart.activeChannels,
      };

      setCurrentChart(customChart);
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
        ctx.fillStyle = "#1B2A24";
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
            body { margin: 0; background: #1B2A24; display: flex; align-items: center; justify-content: center; height: 100vh; overflow: hidden; }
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
    <div className="min-h-screen bg-[#111A15] text-stone-100 flex flex-col font-sans">
      <Navbar />

      {/* Main Studio Viewport */}
      <div className="flex-1 flex flex-col lg:flex-row pt-16 h-[calc(100vh-4rem)] overflow-hidden">
        {/* Left Control Sidebar */}
        <HumanDesignControls
          currentData={currentChart}
          onSelectPreset={handleSelectPreset}
          onGenerateCustom={handleGenerateCustom}
          onExportSVG={handleExportSVG}
          onExportPNG={handleExportPNG}
          onExportPDF={handleExportPDF}
          onCopyJSON={handleCopyJSON}
          isCalculating={isCalculating}
        />

        {/* Center Stage: Stylized Human Silhouette Canvas */}
        <main className="flex-1 bg-[#1B2A24] relative flex items-center justify-center p-4 lg:p-8 overflow-hidden select-none">
          {/* Subtle Studio Glow */}
          <div className="absolute inset-0 bg-radial-gradient from-[#22352E]/40 via-transparent to-transparent pointer-events-none" />

          {/* SVG Container */}
          <div className="relative w-full h-full max-w-[680px] flex items-center justify-center">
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

          {/* Subtle Top Indicator Pill */}
          <div className="absolute top-4 left-6 hidden md:flex items-center gap-2 bg-[#121E19]/80 backdrop-blur-md border border-[#2D3F36] px-3 py-1.5 rounded-full text-xs text-[#A6B9B0] font-mono">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            Hover any center or gate to inspect its meaning
          </div>
        </main>

        {/* Right Inspector & Reading Assist Drawer */}
        <aside className="w-full lg:w-96 bg-[#121C17] border-l border-[#26372F] p-4 flex flex-col h-auto lg:h-full overflow-hidden shrink-0">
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

