import React, { useState } from "react";
import { Check, ChevronDown, ChevronUp } from "lucide-react";
import { CandidateResult, formatDegree } from "@/lib/rectificationEngine";

interface CandidateCardProps {
  candidate: CandidateResult;
  isRecommended?: boolean;
  isActive?: boolean;
  onApplyToChart: () => void;
  onResetTime?: () => void;
  className?: string;
}

// Site theme only (token classes): follows the Navbar light/dark toggle.
export default function CandidateCard({
  candidate,
  isRecommended = false,
  isActive = false,
  onApplyToChart,
  onResetTime,
  className = "",
}: CandidateCardProps) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div
      className={`border bg-al-card text-foreground p-4 sm:p-5 transition-colors ${
        isRecommended ? "border-al-ink" : isActive ? "border-al-gold" : "border-al-line hover:border-al-muted"
      } ${className}`}
    >
      {/* Top Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <div className="flex flex-wrap items-center gap-2 min-w-0">
          <span
            className="font-bold text-sm sm:text-base flex items-center gap-1 cursor-pointer hover:text-al-gold transition-colors"
            onClick={() => setExpanded(!expanded)}
          >
            {candidate.intervalName}
            {expanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </span>

          {isRecommended && <span className="al-badge al-badge--ink">Optimal match</span>}
        </div>

        <div className="flex items-center gap-2">
          {isRecommended && onResetTime && (
            <button type="button" onClick={onResetTime} className="al-link text-xs">
              Reset time
            </button>
          )}

          <button
            type="button"
            data-testid={isRecommended ? "apply-recommended-btn" : undefined}
            onClick={onApplyToChart}
            aria-pressed={isActive}
            className={`al-btn al-ghost al-sm ${isActive ? "!bg-al-ink !text-al-paper !border-al-ink" : ""}`}
          >
            {isActive ? (
              <>
                <Check className="w-3.5 h-3.5" /> Active on chart
              </>
            ) : (
              "+ To the chart"
            )}
          </button>
        </div>
      </div>

      {/* Interval Window and Pinpoint Result */}
      <div className="flex flex-wrap items-baseline justify-between text-xs mb-3 gap-2">
        <div className="al-num text-muted-foreground">
          <span>{candidate.timeWindow.start}</span>
          <span className="mx-1">→</span>
          <span>{candidate.timeWindow.end}</span>
        </div>

        <div className="text-right">
          <span className="text-[11px] mr-1.5 text-muted-foreground">Your result:</span>
          <span
            className={`al-num font-bold text-base tracking-tight ${
              isRecommended ? "text-al-accent" : "text-foreground"
            }`}
          >
            {candidate.resultTime}
          </span>
        </div>
      </div>

      {/* Score Header */}
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-xs mb-2">
        <span className="flex items-center gap-1.5">
          <span className="text-muted-foreground">Events score:</span>
          <span className="al-num font-bold text-sm text-foreground">{candidate.totalScore} pts</span>
        </span>
        <span className="al-num text-[11px] text-muted-foreground">
          Asc: {formatDegree(candidate.ascendantDeg % 30)} · MC: {formatDegree(candidate.mcDeg % 30)}
        </span>
      </div>

      {/* Multi-Event Horizontal Progress Bars */}
      <div className="grid grid-cols-4 sm:grid-cols-8 gap-1.5 pt-1 pb-2">
        {candidate.eventScores.map((ev, i) => {
          const pct = Math.min(100, Math.max(15, Math.round((ev.score / ev.maxScore) * 100)));
          const isHigh = ev.score >= 130;

          return (
            <div key={ev.eventId || i} className="group relative flex flex-col items-center">
              {/* Event Score Label */}
              <span className="al-num text-[10px] mb-1 text-muted-foreground group-hover:text-foreground transition-colors">
                {ev.score}
              </span>

              {/* Bar */}
              <div className="w-full h-2 overflow-hidden bg-al-line/60">
                <div
                  className={`h-full transition-all duration-500 ${isHigh ? "bg-al-gold" : "bg-al-gold/45"}`}
                  style={{ width: `${pct}%` }}
                />
              </div>

              {/* Event Name Tooltip */}
              <div className="absolute bottom-full mb-1.5 hidden group-hover:block z-30 w-48 p-2.5 border border-al-line bg-al-card text-foreground shadow-sm text-[10px] pointer-events-none">
                <div className="font-bold truncate">{ev.eventName}</div>
                <div className="text-al-gold capitalize">{ev.category}</div>
                <div className="mt-1 al-num">{ev.aspectFound}</div>
                <div className="text-muted-foreground text-[9px] mt-0.5">Score: {ev.score} pts</div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Expandable Diagnostic Breakdown */}
      {expanded && (
        <div className="mt-3.5 pt-3 border-t border-al-line space-y-2 text-xs">
          <div className="al-label">Event formula alignment breakdown</div>
          <div className="space-y-1.5">
            {candidate.eventScores.map((ev) => (
              <div
                key={ev.eventId}
                className="flex items-center justify-between p-2 border border-al-line bg-background"
              >
                <div className="flex-1 min-w-0 mr-2">
                  <div className="font-semibold truncate">{ev.eventName}</div>
                  <div className="al-num text-[10px] text-al-gold">{ev.aspectFound}</div>
                </div>
                <div className="al-num font-bold text-xs">{ev.score} pts</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
