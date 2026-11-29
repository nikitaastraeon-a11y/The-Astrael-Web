import React, { useState, useEffect } from "react";
import { Play, Pause, RotateCcw, ChevronLeft, ChevronRight, Clock } from "lucide-react";
import { formatTimeStr } from "@/lib/rectificationEngine";

interface TimeScrubberProps {
  seconds: number;
  dateStr: string;
  originalSeconds: number;
  onChangeSeconds: (sec: number) => void;
  onReset: () => void;
  theme?: "light" | "dark";
  className?: string;
}

export default function TimeScrubber({
  seconds,
  dateStr,
  originalSeconds,
  onChangeSeconds,
  onReset,
  theme = "light",
  className = "",
}: TimeScrubberProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const isLight = theme === "light";

  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = Math.floor(seconds % 60);

  // Play continuous drift animation
  useEffect(() => {
    if (!isPlaying) return;
    const interval = setInterval(() => {
      onChangeSeconds((prev) => (prev + 1) % 86400);
    }, 200);
    return () => clearInterval(interval);
  }, [isPlaying, onChangeSeconds]);

  const handleStep = (deltaSec: number) => {
    const next = ((seconds + deltaSec) % 86400 + 86400) % 86400;
    onChangeSeconds(next);
  };

  const handleHourClick = (h: number) => {
    onChangeSeconds(h * 3600 + minutes * 60 + secs);
  };

  const handleTimeInputChange = (type: "h" | "m" | "s", val: string) => {
    const num = parseInt(val, 10);
    if (isNaN(num)) return;

    if (type === "h") {
      const clamped = Math.max(0, Math.min(23, num));
      onChangeSeconds(clamped * 3600 + minutes * 60 + secs);
    } else if (type === "m") {
      const clamped = Math.max(0, Math.min(59, num));
      onChangeSeconds(hours * 3600 + clamped * 60 + secs);
    } else if (type === "s") {
      const clamped = Math.max(0, Math.min(59, num));
      onChangeSeconds(hours * 3600 + minutes * 60 + clamped);
    }
  };

  return (
    <div
      className={`rounded-2xl p-4 select-none transition-colors border ${
        isLight
          ? "bg-white/95 border-[#111111]/10 text-[#111111] shadow-sm backdrop-blur-md"
          : "bg-[#0d1017]/95 border-slate-800 text-slate-100 shadow-xl backdrop-blur-md"
      } ${className}`}
    >
      {/* 24-Hour Timeline Bar */}
      <div
        className={`flex items-center justify-between gap-1 overflow-x-auto pb-2.5 scrollbar-none border-b mb-3.5 ${
          isLight ? "border-stone-200" : "border-slate-800/80"
        }`}
      >
        {Array.from({ length: 24 }, (_, i) => {
          const isActive = i === hours;
          return (
            <button
              key={i}
              type="button"
              onClick={() => handleHourClick(i)}
              className={`flex-shrink-0 px-2 py-1 text-xs font-mono rounded-md transition-all ${
                isActive
                  ? isLight
                    ? "bg-[#111111] text-[#ffeda8] font-bold shadow-xs scale-105"
                    : "bg-sky-500 text-slate-950 font-bold shadow-[0_0_12px_rgba(56,189,248,0.5)] scale-105"
                  : isLight
                  ? "text-stone-600 hover:text-[#111111] hover:bg-stone-100"
                  : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/60"
              }`}
            >
              {i}
            </button>
          );
        })}
      </div>

      {/* Scrub Slider and Numeric Readouts */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        {/* Left: Step Buttons */}
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => handleStep(-60)}
            title="Backward 1 minute"
            className={`px-2 py-1 text-[11px] font-mono rounded border transition ${
              isLight
                ? "bg-stone-100 hover:bg-stone-200 text-[#111111] border-stone-200"
                : "bg-slate-800/80 hover:bg-slate-700 text-slate-300 border-slate-700/60"
            }`}
          >
            -1m
          </button>
          <button
            type="button"
            onClick={() => handleStep(-10)}
            title="Backward 10 seconds"
            className={`px-2 py-1 text-[11px] font-mono rounded border transition ${
              isLight
                ? "bg-stone-100 hover:bg-stone-200 text-[#111111] border-stone-200"
                : "bg-slate-800/80 hover:bg-slate-700 text-slate-300 border-slate-700/60"
            }`}
          >
            -10s
          </button>
          <button
            type="button"
            onClick={() => handleStep(-1)}
            title="Backward 1 second"
            className={`p-1 rounded border transition ${
              isLight
                ? "bg-stone-100 hover:bg-stone-200 text-[#111111] border-stone-200"
                : "bg-slate-800/80 hover:bg-slate-700 text-slate-300 border-slate-700/60"
            }`}
          >
            <ChevronLeft className="w-3.5 h-3.5" />
          </button>

          {/* Play/Pause */}
          <button
            type="button"
            onClick={() => setIsPlaying(!isPlaying)}
            title={isPlaying ? "Pause simulation" : "Play continuous time drift"}
            className={`p-1.5 rounded-lg transition shadow-xs ${
              isPlaying
                ? isLight
                  ? "bg-[#111111] text-white"
                  : "bg-amber-500 text-slate-950"
                : isLight
                ? "bg-[#da1884] text-white hover:bg-[#c21374]"
                : "bg-slate-800 hover:bg-slate-700 text-sky-400"
            }`}
          >
            {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 fill-current" />}
          </button>

          <button
            type="button"
            onClick={() => handleStep(1)}
            title="Forward 1 second"
            className={`p-1 rounded border transition ${
              isLight
                ? "bg-stone-100 hover:bg-stone-200 text-[#111111] border-stone-200"
                : "bg-slate-800/80 hover:bg-slate-700 text-slate-300 border-slate-700/60"
            }`}
          >
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => handleStep(10)}
            title="Forward 10 seconds"
            className={`px-2 py-1 text-[11px] font-mono rounded border transition ${
              isLight
                ? "bg-stone-100 hover:bg-stone-200 text-[#111111] border-stone-200"
                : "bg-slate-800/80 hover:bg-slate-700 text-slate-300 border-slate-700/60"
            }`}
          >
            +10s
          </button>
          <button
            type="button"
            onClick={() => handleStep(60)}
            title="Forward 1 minute"
            className={`px-2 py-1 text-[11px] font-mono rounded border transition ${
              isLight
                ? "bg-stone-100 hover:bg-stone-200 text-[#111111] border-stone-200"
                : "bg-slate-800/80 hover:bg-slate-700 text-slate-300 border-slate-700/60"
            }`}
          >
            +1m
          </button>
        </div>

        {/* Center: Continuous Scrub Range Slider */}
        <div className="flex-1 min-w-[140px] px-2">
          <input
            type="range"
            min={0}
            max={86399}
            value={seconds}
            onChange={(e) => onChangeSeconds(Number(e.target.value))}
            className={`w-full rounded-lg cursor-pointer h-2 ${
              isLight ? "accent-[#da1884] bg-stone-200" : "accent-sky-400 bg-slate-800"
            }`}
          />
        </div>

        {/* Right: Direct Numeric Inputs & Date */}
        <div className="flex items-center gap-2 font-mono">
          <div
            className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold border ${
              isLight
                ? "bg-[#fbf9f4] border-stone-300 text-[#111111]"
                : "bg-slate-900 border-slate-700/80 text-slate-300"
            }`}
          >
            <Clock className={`w-3.5 h-3.5 ${isLight ? "text-[#da1884]" : "text-sky-400"}`} />
            <input
              type="text"
              value={String(hours).padStart(2, "0")}
              onChange={(e) => handleTimeInputChange("h", e.target.value)}
              className="w-6 text-center bg-transparent focus:outline-none focus:text-[#da1884]"
            />
            <span className={isLight ? "text-stone-400" : "text-slate-500"}>:</span>
            <input
              type="text"
              value={String(minutes).padStart(2, "0")}
              onChange={(e) => handleTimeInputChange("m", e.target.value)}
              className="w-6 text-center bg-transparent focus:outline-none focus:text-[#da1884]"
            />
            <span className={isLight ? "text-stone-400" : "text-slate-500"}>:</span>
            <input
              type="text"
              value={String(secs).padStart(2, "0")}
              onChange={(e) => handleTimeInputChange("s", e.target.value)}
              className={`w-6 text-center bg-transparent font-extrabold focus:outline-none ${
                isLight ? "text-[#da1884]" : "text-sky-400"
              }`}
            />
          </div>

          {/* Reset Button */}
          <button
            type="button"
            onClick={onReset}
            title={`Reset time to initial ${formatTimeStr(originalSeconds)}`}
            className={`p-1.5 rounded-lg border transition ${
              isLight
                ? "bg-stone-100 hover:bg-stone-200 text-stone-600 hover:text-[#111111] border-stone-200"
                : "bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-slate-200 border-slate-700/50"
            }`}
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
