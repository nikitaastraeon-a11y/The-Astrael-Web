import React from "react";
import {
  CENTER_MEANINGS,
  GATE_NAMES,
  HumanDesignChartData,
  CenterMeaning,
} from "./humanDesignData";
import { Sparkles, Copy, Check, Heart, Shield, Activity, Lightbulb } from "lucide-react";

interface FloatingTooltipProps {
  visible: boolean;
  x: number;
  y: number;
  hoverType: "center" | "gate" | null;
  hoverId: string | number | null;
  data: HumanDesignChartData;
}

export const HumanDesignFloatingTooltip: React.FC<FloatingTooltipProps> = ({
  visible,
  x,
  y,
  hoverType,
  hoverId,
  data,
}) => {
  if (!visible || !hoverType || hoverId === null) return null;

  const definedSet = new Set(data.definedCenters || []);

  // Center tooltip content
  if (hoverType === "center") {
    const centerName = String(hoverId);
    const meta = CENTER_MEANINGS[centerName];
    if (!meta) return null;

    const isDefined = definedSet.has(centerName);
    const activeGatesInCenter = meta.gates.filter(
      (g) => (data.activeGates || {})[g] !== undefined
    );

    return (
      <div
        className="fixed pointer-events-none z-50 transition-all duration-150 transform -translate-x-1/2 -translate-y-full -mt-4 w-80 max-w-[90vw] p-4 rounded-xl shadow-2xl border border-amber-500/30 backdrop-blur-xl bg-[#121E19]/95 text-white"
        style={{ left: `${x}px`, top: `${y}px` }}
      >
        <div className="flex items-center justify-between gap-2 mb-1.5">
          <span
            className={`text-[9px] font-bold tracking-widest uppercase px-2 py-0.5 rounded-full ${
              isDefined
                ? "bg-[#D06E66] text-white shadow-sm"
                : "bg-[#2D3F36] text-[#A6B9B0]"
            }`}
          >
            {isDefined ? "Defined Center" : "Undefined Center"}
          </span>
          <span className="text-[10px] text-amber-300 font-mono tracking-wider">
            {meta.biology}
          </span>
        </div>

        <h4 className="font-serif text-lg font-bold text-white tracking-wide">
          {meta.name}
        </h4>
        <p className="text-[11px] text-amber-200/90 font-medium mb-2">{meta.role}</p>

        <p className="text-[12px] leading-relaxed text-[#D2E0D8] mb-3">
          {isDefined ? meta.definedMeaning : meta.undefinedMeaning}
        </p>

        <div className="pt-2 border-t border-[#26372F] flex flex-col gap-1 text-[11px]">
          <div className="flex items-start gap-1.5 text-stone-300">
            <span className="text-amber-400 font-semibold shrink-0">Not-Self:</span>
            <span className="italic text-stone-300">{meta.notSelfQuestion}</span>
          </div>

          <div className="text-[10.5px] text-[#93A79E] mt-1 font-mono">
            {activeGatesInCenter.length > 0 ? (
              <span>
                Active Gates:{" "}
                <strong className="text-white">
                  {activeGatesInCenter.map((g) => `Gate ${g}`).join(", ")}
                </strong>
              </span>
            ) : (
              <span>No active gates in this center (Completely open)</span>
            )}
          </div>
        </div>
      </div>
    );
  }

  // Gate tooltip content
  if (hoverType === "gate") {
    const gateNum = Number(hoverId);
    const gateInfo = GATE_NAMES[gateNum];
    const act = (data.activeGates || {})[gateNum];

    return (
      <div
        className="fixed pointer-events-none z-50 transition-all duration-150 transform -translate-x-1/2 -translate-y-full -mt-4 w-72 max-w-[90vw] p-3.5 rounded-xl shadow-2xl border border-amber-500/30 backdrop-blur-xl bg-[#121E19]/95 text-white"
        style={{ left: `${x}px`, top: `${y}px` }}
      >
        <div className="flex items-center justify-between gap-2 mb-1">
          <span
            className={`text-[9px] font-bold tracking-widest uppercase px-2 py-0.5 rounded-full ${
              act
                ? act === "both"
                  ? "bg-purple-600 text-white"
                  : act === "design"
                  ? "bg-[#C4384B] text-white"
                  : "bg-stone-900 text-white border border-stone-700"
                : "bg-[#2D3F36] text-[#A6B9B0]"
            }`}
          >
            {act ? `${act.toUpperCase()} ACTIVATION` : "DORMANT GATE"}
          </span>
          <span className="text-[10.5px] text-amber-300 font-mono font-bold">
            Gate {gateNum}
          </span>
        </div>

        <h4 className="font-serif text-base font-bold text-white">
          {gateInfo ? gateInfo.name : `Gate ${gateNum}`}
        </h4>
        <p className="text-[10.5px] text-[#A6B9B0] mb-2 font-mono">
          Located in {gateInfo ? gateInfo.center : "BodyGraph"}
        </p>

        <p className="text-[11.5px] leading-relaxed text-[#D2E0D8]">
          {gateInfo
            ? gateInfo.keynote
            : `Archetypal frequency of gate ${gateNum} channeling life force through the body.`}
        </p>

        {act && (
          <div className="mt-2 pt-2 border-t border-[#26372F] text-[10.5px] text-amber-200/90 font-mono">
            {act === "personality"
              ? "● Conscious Mind Activation (Black)"
              : act === "design"
              ? "● Unconscious Body Activation (Red)"
              : "● Dual Activation (Conscious & Unconscious)"}
          </div>
        )}
      </div>
    );
  }

  return null;
};

// ─────────────────────────────────────────────────────────────────────────────
// DOCKED INSPECTOR PANEL / READING ASSIST DRAWER
// ─────────────────────────────────────────────────────────────────────────────
interface DockedInspectorProps {
  selectedCenter: string | null;
  selectedGate: number | null;
  data: HumanDesignChartData;
  onSelectCenter: (name: string) => void;
  onClose: () => void;
}

export const HumanDesignDockedInspector: React.FC<DockedInspectorProps> = ({
  selectedCenter,
  selectedGate,
  data,
  onSelectCenter,
  onClose,
}) => {
  const [copied, setCopied] = React.useState(false);
  const definedSet = new Set(data.definedCenters || []);

  const activeCenterName = selectedCenter || "Throat";
  const meta = CENTER_MEANINGS[activeCenterName];

  if (!meta) return null;
  const isDefined = definedSet.has(activeCenterName);

  const activeGatesInCenter = meta.gates.filter(
    (g) => (data.activeGates || {})[g] !== undefined
  );

  const handleCopyInterpretation = () => {
    const text = `
HUMAN DESIGN READING • ${activeCenterName.toUpperCase()} CENTER
Status: ${isDefined ? "Defined (Consistent Energy)" : "Undefined (Wisdom Antenna)"}
Biological Connection: ${meta.biology}
Core Role: ${meta.role}

Interpretation:
${isDefined ? meta.definedMeaning : meta.undefinedMeaning}

Not-Self Trap Question:
"${meta.notSelfQuestion}"

Alignment Affirmation:
"${meta.affirmation}"

Active Gates in this chart: ${
      activeGatesInCenter.length > 0
        ? activeGatesInCenter
            .map((g) => `Gate ${g} (${GATE_NAMES[g]?.name || ""})`)
            .join(", ")
        : "Completely open in this chart"
    }
    `.trim();

    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="bg-[#121C17] border border-[#26372F] rounded-2xl p-5 text-white flex flex-col h-full shadow-xl">
      {/* Header bar */}
      <div className="flex items-center justify-between mb-4 pb-3 border-b border-[#223329]">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-amber-400" />
          <h3 className="font-serif text-lg tracking-wide">Center Wisdom &amp; Reading</h3>
        </div>
        <button
          onClick={handleCopyInterpretation}
          className="flex items-center gap-1.5 px-3 py-1 text-xs rounded-md bg-[#1B2A24] border border-[#2D3E36] hover:border-amber-400/50 hover:text-amber-300 transition-all font-mono"
        >
          {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
          {copied ? "Copied Reading" : "Copy for Etsy"}
        </button>
      </div>

      {/* Center Selector Pills */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-2 mb-3 scrollbar-thin">
        {Object.keys(CENTER_MEANINGS).map((cName) => {
          const isDef = definedSet.has(cName);
          const isSelected = activeCenterName === cName;
          return (
            <button
              key={cName}
              onClick={() => onSelectCenter(cName)}
              className={`shrink-0 px-2.5 py-1 rounded-md text-[11px] font-mono transition-all ${
                isSelected
                  ? "bg-amber-400 text-stone-950 font-bold shadow-md"
                  : isDef
                  ? "bg-[#1E2E26] text-amber-200 border border-[#354A3E]"
                  : "bg-[#16231D] text-[#869A90] border border-[#23352B]"
              }`}
            >
              {cName}
              {isDef && <span className="ml-1 inline-block w-1.5 h-1.5 rounded-full bg-[#D06E66]" />}
            </button>
          );
        })}
      </div>

      {/* Main Reading Card */}
      <div className="flex-1 overflow-y-auto pr-1 flex flex-col gap-3">
        <div className="p-3.5 rounded-xl bg-[#182620] border border-[#2B3C32]">
          <div className="flex items-center justify-between gap-2 mb-1">
            <span
              className={`text-[9.5px] font-bold tracking-widest uppercase px-2.5 py-0.5 rounded-full ${
                isDefined
                  ? "bg-[#D06E66] text-white"
                  : "bg-[#283830] text-[#A6B9B0] border border-[#3A4E43]"
              }`}
            >
              {isDefined ? "Defined Center" : "Undefined Center"}
            </span>
            <span className="text-xs text-amber-300 font-mono">{meta.biology}</span>
          </div>

          <h4 className="font-serif text-xl font-bold text-white tracking-wide mt-1">
            {meta.name}
          </h4>
          <p className="text-xs text-amber-200 font-medium">{meta.role}</p>
        </div>

        {/* Personalized Reading Meaning */}
        <div className="p-4 rounded-xl bg-[#16241E] border border-[#24362C] flex flex-col gap-2">
          <div className="flex items-center gap-2 text-xs font-semibold text-amber-300 font-mono uppercase tracking-wider">
            <Lightbulb className="w-3.5 h-3.5 text-amber-400" />
            {isDefined ? "Your Innate Power" : "Your Receptive Wisdom"}
          </div>
          <p className="text-[12.5px] leading-relaxed text-[#D2E0D8]">
            {isDefined ? meta.definedMeaning : meta.undefinedMeaning}
          </p>
        </div>

        {/* Not-Self Trap */}
        <div className="p-3.5 rounded-xl bg-[#1A231F] border border-[#2B3730] flex flex-col gap-1.5">
          <div className="flex items-center gap-2 text-[11px] font-bold text-[#E29A86] font-mono uppercase tracking-wider">
            <Shield className="w-3.5 h-3.5" />
            Not-Self Mind Trap Question
          </div>
          <p className="text-xs italic text-[#F2C4B7] leading-relaxed">
            "{meta.notSelfQuestion}"
          </p>
        </div>

        {/* Alignment Affirmation */}
        <div className="p-3.5 rounded-xl bg-[#15271F] border border-[#274032] flex flex-col gap-1.5">
          <div className="flex items-center gap-2 text-[11px] font-bold text-emerald-300 font-mono uppercase tracking-wider">
            <Heart className="w-3.5 h-3.5 text-emerald-400" />
            Alignment Affirmation
          </div>
          <p className="text-xs text-[#C8E0D2] leading-relaxed italic">
            "{meta.affirmation}"
          </p>
        </div>

        {/* Active Gates in this Center */}
        <div className="p-3.5 rounded-xl bg-[#182620] border border-[#2B3C32]">
          <div className="text-[11px] font-mono uppercase tracking-wider text-amber-300 mb-2">
            Gates in this Center
          </div>
          <div className="flex flex-wrap gap-2">
            {meta.gates.map((gNum) => {
              const act = (data.activeGates || {})[gNum];
              const gInfo = GATE_NAMES[gNum];
              return (
                <div
                  key={gNum}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-mono flex items-center gap-2 border ${
                    act
                      ? act === "both"
                        ? "bg-purple-950/60 border-purple-400 text-purple-200"
                        : act === "design"
                        ? "bg-[#C4384B]/20 border-[#C4384B] text-[#FFA8B6]"
                        : "bg-stone-900 border-amber-400/50 text-amber-200"
                      : "bg-[#141F1A] border-[#25362C] text-[#697C73]"
                  }`}
                >
                  <span className="font-bold">Gate {gNum}</span>
                  <span className="text-[10px] opacity-80">{gInfo?.name}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

