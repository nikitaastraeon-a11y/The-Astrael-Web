import React, { useState, useEffect } from "react";
import { Play, Pause, RotateCcw, ChevronLeft, ChevronRight, Clock } from "lucide-react";
import { formatTimeStr } from "@/lib/rectificationEngine";

interface TimeScrubberProps {
  seconds: number;
  dateStr: string;
  originalSeconds: number;
  onChangeSeconds: React.Dispatch<React.SetStateAction<number>>;
  onReset: () => void;
  className?: string;
}

// Site theme only (token classes): follows the Navbar light/dark toggle.
export default function TimeScrubber({
  seconds,
  dateStr,
  originalSeconds,
  onChangeSeconds,
  onReset,
  className = "",
}: TimeScrubberProps) {
  const [isPlaying, setIsPlaying] = useState(false);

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

  const stepBtn =
    "al-num px-2 py-1 text-[11px] border border-al-line bg-al-card text-foreground hover:border-al-ink transition-colors";
  const iconBtn = "p-1 border border-al-line bg-al-card text-foreground hover:border-al-ink transition-colors";

  return (
    <div className={`al-panel select-none ${className}`}>
      {/* 24-Hour Timeline Bar */}
      <div className="grid grid-cols-12 md:grid-cols-[repeat(24,minmax(0,1fr))] gap-0.5 pb-2.5 border-b border-al-line mb-3.5">
        {Array.from({ length: 24 }, (_, i) => {
          const isActive = i === hours;
          return (
            <button
              key={i}
              type="button"
              onClick={() => handleHourClick(i)}
              aria-pressed={isActive}
              className={`al-num min-w-0 px-0 py-1 text-xs text-center transition-colors ${
                isActive
                  ? "bg-al-ink text-al-paper font-bold"
                  : "text-muted-foreground hover:text-foreground hover:bg-al-line/40"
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
        <div className="flex flex-wrap items-center gap-1">
          <button type="button" onClick={() => handleStep(-60)} title="Backward 1 minute" className={stepBtn}>
            -1m
          </button>
          <button type="button" onClick={() => handleStep(-10)} title="Backward 10 seconds" className={stepBtn}>
            -10s
          </button>
          <button type="button" onClick={() => handleStep(-1)} title="Backward 1 second" className={iconBtn}>
            <ChevronLeft className="w-3.5 h-3.5" />
          </button>

          {/* Play/Pause */}
          <button
            type="button"
            onClick={() => setIsPlaying(!isPlaying)}
            title={isPlaying ? "Pause simulation" : "Play continuous time drift"}
            aria-pressed={isPlaying}
            className={`p-1.5 border border-al-ink transition-colors ${
              isPlaying ? "bg-al-ink text-al-paper" : "bg-al-card text-foreground hover:bg-al-line/40"
            }`}
          >
            {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 fill-current" />}
          </button>

          <button type="button" onClick={() => handleStep(1)} title="Forward 1 second" className={iconBtn}>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
          <button type="button" onClick={() => handleStep(10)} title="Forward 10 seconds" className={stepBtn}>
            +10s
          </button>
          <button type="button" onClick={() => handleStep(60)} title="Forward 1 minute" className={stepBtn}>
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
            className="w-full cursor-pointer h-2 accent-al-gold"
          />
        </div>

        {/* Right: Direct Numeric Inputs & Date */}
        <div className="flex items-center gap-2">
          <div className="al-num flex items-center gap-1 px-2.5 py-1.5 text-xs font-bold border border-al-line bg-background text-foreground">
            <Clock className="w-3.5 h-3.5 text-al-gold" />
            <input
              type="text"
              value={String(hours).padStart(2, "0")}
              onChange={(e) => handleTimeInputChange("h", e.target.value)}
              className="w-6 text-center bg-transparent focus:outline-none focus:text-al-gold"
            />
            <span className="text-muted-foreground">:</span>
            <input
              type="text"
              value={String(minutes).padStart(2, "0")}
              onChange={(e) => handleTimeInputChange("m", e.target.value)}
              className="w-6 text-center bg-transparent focus:outline-none focus:text-al-gold"
            />
            <span className="text-muted-foreground">:</span>
            <input
              type="text"
              value={String(secs).padStart(2, "0")}
              onChange={(e) => handleTimeInputChange("s", e.target.value)}
              className="w-6 text-center bg-transparent font-extrabold focus:outline-none focus:text-al-gold"
            />
          </div>

          {/* Reset Button */}
          <button
            type="button"
            onClick={onReset}
            title={`Reset time to initial ${formatTimeStr(originalSeconds)}`}
            className="p-1.5 border border-al-line bg-al-card text-muted-foreground hover:text-foreground hover:border-al-ink transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
