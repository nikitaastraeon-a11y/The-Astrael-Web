import React, { useState } from "react";
import { Check, ArrowRight, Sparkles, ChevronDown, ChevronUp, Clock, Info } from "lucide-react";
import { CandidateResult, formatDegree } from "@/lib/rectificationEngine";

interface CandidateCardProps {
  candidate: CandidateResult;
  isRecommended?: boolean;
  isActive?: boolean;
  onApplyToChart: () => void;
  onResetTime?: () => void;
  theme?: "light" | "dark";
  className?: string;
}

export default function CandidateCard({
  candidate,
  isRecommended = false,
  isActive = false,
  onApplyToChart,
  onResetTime,
  theme = "light",
  className = "",
}: CandidateCardProps) {
  const [expanded, setExpanded] = useState(false);
  const isLight = theme === "light";

  return (
    <div
      className={`rounded-2xl transition-all duration-300 border p-4 sm:p-5 ${
        isRecommended
          ? isLight
            ? "bg-gradient-to-b from-[#fffbfc] via-[#fff8fa] to-white border-[#da1884]/35 shadow-md shadow-pink-100/50"
            : "bg-gradient-to-b from-[#0f172a]/95 via-[#0c1222]/90 to-[#080d1a]/95 border-sky-500/60 shadow-[0_0_25px_rgba(56,189,248,0.18)]"
          : isActive
          ? isLight
            ? "bg-[#faf9f5] border-[#111111]/30 shadow-xs"
            : "bg-[#0f1422] border-sky-400/40"
          : isLight
          ? "bg-white border-stone-200/80 hover:border-stone-300 hover:shadow-xs"
          : "bg-[#0a0d14]/80 border-slate-800/90 hover:border-slate-700"
      } ${className}`}
    >
      {/* Top Header */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          {isRecommended && (
            <span
              className={`flex h-2.5 w-2.5 rounded-full animate-pulse ${
                isLight ? "bg-[#da1884] shadow-[0_0_8px_#da1884]" : "bg-sky-400 shadow-[0_0_8px_#38bdf8]"
              }`}
            />
          )}

          <span
            className={`font-bold text-sm sm:text-base flex items-center gap-1 cursor-pointer transition-colors ${
              isRecommended
                ? isLight
                  ? "text-[#111111] hover:text-[#da1884]"
                  : "text-sky-300"
                : isLight
                ? "text-stone-800 hover:text-[#111111]"
                : "text-slate-200"
            }`}
            onClick={() => setExpanded(!expanded)}
          >
            {candidate.intervalName}
            {expanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </span>

          {isRecommended && (
            <span
              className={`text-[10px] sm:text-[11px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-full border ${
                isLight
                  ? "bg-[#fce7f3] text-[#da1884] border-[#da1884]/30"
                  : "bg-sky-500/20 text-sky-300 border-sky-500/30"
              }`}
            >
              ✦ Optimal Match
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          {isRecommended && onResetTime && (
            <button
              type="button"
              onClick={onResetTime}
              className={`text-xs px-2.5 py-1 rounded-lg border transition ${
                isLight
                  ? "bg-stone-100 hover:bg-stone-200 text-stone-700 border-stone-200"
                  : "bg-slate-800 hover:bg-slate-700 text-slate-300 border-slate-700"
              }`}
            >
              Reset time
            </button>
          )}

          <button
            type="button"
            data-testid={isRecommended ? "apply-recommended-btn" : undefined}
            onClick={onApplyToChart}
            className={`text-xs px-3 py-1.5 rounded-lg font-bold transition flex items-center gap-1 shadow-xs ${
              isActive
                ? "bg-emerald-600 text-white"
                : isRecommended
                ? isLight
                  ? "bg-[#111111] text-white hover:bg-[#da1884]"
                  : "bg-sky-500 hover:bg-sky-400 text-slate-950"
                : isLight
                ? "bg-stone-100 hover:bg-stone-200 text-[#111111] border border-stone-200"
                : "bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700"
            }`}
          >
            {isActive ? (
              <>
                <Check className="w-3.5 h-3.5 text-white" /> Active on Chart
              </>
            ) : (
              "+ To the chart"
            )}
          </button>
        </div>
      </div>

      {/* Interval Window and Pinpoint Result */}
      <div className="flex flex-wrap items-baseline justify-between text-xs font-mono mb-3 gap-2">
        <div className={isLight ? "text-stone-500" : "text-slate-400"}>
          <span>{candidate.timeWindow.start}</span>
          <span className="mx-1 text-stone-400">→</span>
          <span>{candidate.timeWindow.end}</span>
        </div>

        <div className="text-right">
          <span className={`text-[11px] mr-1 ${isLight ? "text-stone-500" : "text-slate-400"}`}>
            Your result:
          </span>
          <span
            className={`font-extrabold text-base tracking-tight ${
              isRecommended
                ? isLight
                  ? "text-[#da1884]"
                  : "text-sky-300"
                : isLight
                ? "text-[#111111]"
                : "text-amber-300"
            }`}
          >
            {candidate.resultTime}
          </span>
        </div>
      </div>

      {/* Score Header */}
      <div className="flex items-center justify-between text-xs mb-2">
        <span className="font-bold font-mono flex items-center gap-1.5">
          <span className={isLight ? "text-stone-600" : "text-slate-300"}>Events Score:</span>
          <span
            className={`font-extrabold text-sm ${
              isLight ? "text-[#da1884]" : "text-sky-400"
            }`}
          >
            {candidate.totalScore} pts
          </span>
        </span>
        <span className={`text-[11px] font-mono ${isLight ? "text-stone-500" : "text-slate-500"}`}>
          Asc: {formatDegree(candidate.ascendantDeg % 30)} • MC: {formatDegree(candidate.mcDeg % 30)}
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
              <span
                className={`text-[10px] font-mono mb-1 transition font-semibold ${
                  isLight
                    ? "text-stone-500 group-hover:text-[#da1884]"
                    : "text-slate-400 group-hover:text-sky-300"
                }`}
              >
                {ev.score}
              </span>

              {/* Bar */}
              <div
                className={`w-full h-2.5 rounded-full overflow-hidden border ${
                  isLight ? "bg-stone-100 border-stone-200" : "bg-slate-800/80 border-slate-700/50"
                }`}
              >
                <div
                  className={`h-full rounded-full transition-all duration-500 ${
                    isLight
                      ? isRecommended
                        ? isHigh
                          ? "bg-gradient-to-r from-[#da1884] to-[#f472b6]"
                          : "bg-[#da1884]/75"
                        : isHigh
                        ? "bg-[#059669]"
                        : "bg-stone-400"
                      : isRecommended
                      ? isHigh
                        ? "bg-gradient-to-r from-sky-500 to-cyan-300"
                        : "bg-sky-500/70"
                      : isHigh
                      ? "bg-emerald-400"
                      : "bg-slate-500"
                  }`}
                  style={{ width: `${pct}%` }}
                />
              </div>

              {/* Event Name Tooltip */}
              <div
                className={`absolute bottom-full mb-1.5 hidden group-hover:block z-30 w-48 p-2.5 rounded-xl border shadow-xl text-[10px] pointer-events-none ${
                  isLight
                    ? "bg-white border-stone-200 text-[#111111]"
                    : "bg-slate-900 border-slate-700 text-slate-200"
                }`}
              >
                <div className={`font-bold truncate ${isLight ? "text-[#da1884]" : "text-sky-300"}`}>
                  {ev.eventName}
                </div>
                <div className="text-stone-500 capitalize">{ev.category}</div>
                <div className={`mt-1 font-mono font-semibold ${isLight ? "text-[#059669]" : "text-emerald-400"}`}>
                  {ev.aspectFound}
                </div>
                <div className="text-stone-400 text-[9px] mt-0.5">Score: {ev.score} pts</div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Expandable Diagnostic Breakdown */}
      {expanded && (
        <div
          className={`mt-3.5 pt-3 border-t space-y-2 text-xs ${
            isLight ? "border-stone-200" : "border-slate-800/80"
          }`}
        >
          <div className="text-[11px] font-bold uppercase tracking-wider font-mono text-stone-500">
            Event Formula Alignment Breakdown
          </div>
          <div className="space-y-1.5">
            {candidate.eventScores.map((ev) => (
              <div
                key={ev.eventId}
                className={`flex items-center justify-between p-2 rounded-lg border ${
                  isLight
                    ? "bg-[#fbf9f4] border-stone-200 text-[#111111]"
                    : "bg-slate-900/60 border-slate-800/60 text-slate-200"
                }`}
              >
                <div className="flex-1 mr-2">
                  <div className="font-semibold truncate">{ev.eventName}</div>
                  <div className={`text-[10px] font-mono ${isLight ? "text-[#da1884]" : "text-sky-400"}`}>
                    {ev.aspectFound}
                  </div>
                </div>
                <div className="font-mono font-bold text-xs">{ev.score} pts</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
