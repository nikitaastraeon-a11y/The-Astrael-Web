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
        role="tooltip"
        className="fixed pointer-events-none z-50 -translate-x-1/2 -translate-y-full -mt-4 w-80 max-w-[90vw] p-4 bg-card text-foreground border border-border shadow-md"
        style={{ left: `${x}px`, top: `${y}px` }}
      >
        <div className="flex items-center justify-between gap-2 mb-2">
          <span className={isDefined ? "al-badge al-badge--ink" : "al-badge"}>
            {isDefined ? "Defined center" : "Undefined center"}
          </span>
          <span className="text-xs text-muted-foreground">{meta.biology}</span>
        </div>

        <h4 className="text-lg font-extrabold tracking-tight leading-tight">{meta.name}</h4>
        <p className="al-label mt-1 mb-2">{meta.role}</p>

        <p className="text-sm leading-relaxed mb-3">
          {isDefined ? meta.definedMeaning : meta.undefinedMeaning}
        </p>

        <div className="pt-2 border-t border-border flex flex-col gap-1 text-xs">
          <div className="flex items-start gap-1.5">
            <span className="font-semibold shrink-0">Not-self:</span>
            <span className="italic text-muted-foreground">{meta.notSelfQuestion}</span>
          </div>

          <div className="text-muted-foreground mt-1">
            {activeGatesInCenter.length > 0 ? (
              <span>
                Active gates:{" "}
                <strong className="text-foreground al-num">
                  {activeGatesInCenter.map((g) => `${g}`).join(", ")}
                </strong>
              </span>
            ) : (
              <span>No active gates in this center (completely open)</span>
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
        role="tooltip"
        className="fixed pointer-events-none z-50 -translate-x-1/2 -translate-y-full -mt-4 w-72 max-w-[90vw] p-3.5 bg-card text-foreground border border-border shadow-md"
        style={{ left: `${x}px`, top: `${y}px` }}
      >
        <div className="flex items-center justify-between gap-2 mb-2">
          <span className={act ? "al-badge al-badge--ink" : "al-badge"}>
            {act
              ? act === "both"
                ? "Personality + design"
                : act === "design"
                ? "Design (red)"
                : "Personality (black)"
              : "Dormant gate"}
          </span>
          <span className="text-xs font-semibold al-num text-al-gold">Gate {gateNum}</span>
        </div>

        <h4 className="text-base font-extrabold tracking-tight leading-tight">
          {gateInfo ? gateInfo.name : `Gate ${gateNum}`}
        </h4>
        <p className="text-xs text-muted-foreground mb-2">
          In the {gateInfo ? gateInfo.center : "bodygraph"}
        </p>

        <p className="text-sm leading-relaxed">
          {gateInfo
            ? gateInfo.keynote
            : `Archetypal frequency of gate ${gateNum} channeling life force through the body.`}
        </p>

        {act && (
          <div className="mt-2 pt-2 border-t border-border text-xs text-muted-foreground">
            {act === "personality"
              ? "Conscious activation (personality, black)"
              : act === "design"
              ? "Unconscious activation (design, red)"
              : "Both conscious and unconscious"}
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
    <div className="al-panel">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <h2 className="al-panel-title !mb-0">Center reading</h2>
        <button type="button" onClick={handleCopyInterpretation} className="al-btn al-ghost al-sm">
          {copied ? <Check className="w-3.5 h-3.5" aria-hidden="true" /> : <Copy className="w-3.5 h-3.5" aria-hidden="true" />}
          {copied ? "Copied" : "Copy reading"}
        </button>
      </div>

      {/* Center selector */}
      <div className="al-tabs mb-5" role="group" aria-label="Choose a center">
        {Object.keys(CENTER_MEANINGS).map((cName) => {
          const isDef = definedSet.has(cName);
          const isSelected = activeCenterName === cName;
          return (
            <button
              key={cName}
              type="button"
              onClick={() => onSelectCenter(cName)}
              aria-pressed={isSelected}
              title={isDef ? `${cName} (defined)` : `${cName} (undefined)`}
              className="al-tab !min-h-0 !py-1.5 !px-2.5 !text-[.8rem] inline-flex items-center gap-1.5"
            >
              {cName}
              {isDef && <span className="inline-block w-1.5 h-1.5 rounded-full bg-current opacity-70" aria-hidden="true" />}
            </button>
          );
        })}
      </div>

      {/* Center heading */}
      <div className="pb-4 border-b border-border">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
          <span className={isDefined ? "al-badge al-badge--ink" : "al-badge"}>
            {isDefined ? "Defined center" : "Undefined center"}
          </span>
          <span className="text-xs text-muted-foreground">{meta.biology}</span>
        </div>
        <h3>{meta.name}</h3>
        <p className="text-sm text-muted-foreground">{meta.role}</p>
      </div>

      {/* Reading */}
      <div className="py-4 border-b border-border">
        <span className="al-label mb-1.5">
          {isDefined ? "Your consistent energy" : "Where you take in others"}
        </span>
        <p className="text-[.95rem] leading-relaxed">
          {isDefined ? meta.definedMeaning : meta.undefinedMeaning}
        </p>
      </div>

      {/* Not-self question */}
      <div className="py-4 border-b border-border">
        <span className="al-label mb-1.5">Not-self question</span>
        <p className="text-sm italic leading-relaxed">"{meta.notSelfQuestion}"</p>
      </div>

      {/* Affirmation */}
      <div className="py-4 border-b border-border">
        <span className="al-label mb-1.5">Affirmation</span>
        <p className="text-sm italic leading-relaxed">"{meta.affirmation}"</p>
      </div>

      {/* Gates in this center */}
      <div className="pt-4">
        <span className="al-label mb-2">Gates in this center</span>
        <ul className="flex flex-col">
          {meta.gates.map((gNum) => {
            const act = (data.activeGates || {})[gNum];
            const gInfo = GATE_NAMES[gNum];
            return (
              <li
                key={gNum}
                className={`flex items-baseline justify-between gap-3 py-1.5 border-b border-border last:border-0 text-sm ${
                  act ? "text-foreground" : "text-muted-foreground"
                }`}
              >
                <span className="min-w-0">
                  <span className="al-num font-semibold mr-2">{gNum}</span>
                  {gInfo?.name}
                </span>
                <span className="shrink-0 text-xs">
                  {act === "both"
                    ? "Both"
                    : act === "design"
                    ? "Design"
                    : act === "personality"
                    ? "Personality"
                    : "Open"}
                </span>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
};

