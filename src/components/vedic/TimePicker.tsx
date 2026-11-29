import { useEffect, useRef, useState } from "react";
import { Clock } from "lucide-react";

/**
 * TimePicker — type a time directly (e.g. "6:31 pm", "1831") or pick it in a
 * no-scroll grid: Hour → Minute, with an AM/PM toggle. Exact minutes come
 * through typing; the grid offers quick 5-minute steps. Matches DatePicker.
 */

export interface TimeValue { hour12: number; minute: number; isPM: boolean; }

interface Props {
  value: TimeValue;
  onChange: (v: TimeValue) => void;
}

type View = "hour" | "minute";

const pad = (n: number) => String(n).padStart(2, "0");
const HOURS = Array.from({ length: 12 }, (_, i) => i + 1);
const MIN_STEPS = Array.from({ length: 12 }, (_, i) => i * 5); // 00..55

import { parseFlexibleTime } from "@/lib/birthsky/dateTime";

const fmt = (v: TimeValue) => (v.hour12 > 0 ? `${pad(v.hour12)}:${pad(v.minute)} ${v.isPM ? "PM" : "AM"}` : "");

const TimePicker = ({ value, onChange }: Props) => {
  const [open, setOpen] = useState(false);
  const [view, setView] = useState<View>("hour");
  const [text, setText] = useState(fmt(value));
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => { setText(fmt(value)); }, [value.hour12, value.minute, value.isPM]);

  useEffect(() => {
    const onDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, []);

  const commitText = (raw: string) => {
    const parsed = parseFlexibleTime(raw);
    if (parsed) {
      onChange({ hour12: parsed.hour12, minute: parsed.minute, isPM: parsed.isPM });
      setText(fmt({ hour12: parsed.hour12, minute: parsed.minute, isPM: parsed.isPM }));
      return;
    }
    setText(fmt(value));
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    const pasted = e.clipboardData.getData("text");
    if (!pasted) return;
    const parsed = parseFlexibleTime(pasted);
    if (parsed) {
      e.preventDefault();
      onChange({ hour12: parsed.hour12, minute: parsed.minute, isPM: parsed.isPM });
      setText(fmt({ hour12: parsed.hour12, minute: parsed.minute, isPM: parsed.isPM }));
      setOpen(false);
    }
  };

  const pickHour = (h: number) => { onChange({ ...value, hour12: h }); setView("minute"); };
  const pickMinute = (m: number) => { onChange({ ...value, minute: m }); setOpen(false); };
  const setMeridiem = (pm: boolean) => onChange({ ...value, isPM: pm });

  const cell = "font-mono text-[13px] flex items-center justify-center transition-colors border py-2.5";

  return (
    <div className="relative" ref={ref}>
      <input
        type="text"
        value={text}
        placeholder="HH:MM AM"
        onChange={(e) => setText(e.target.value)}
        onPaste={handlePaste}
        onBlur={(e) => commitText(e.target.value)}
        onKeyDown={(e) => { if (e.key === "Enter") { commitText(text); setOpen(false); } }}
        onFocus={() => { setView("hour"); setOpen(true); }}
        className="w-full bg-secondary/40 border border-border pl-3.5 pr-10 py-3 font-mono text-sm text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:border-foreground/60 focus:bg-secondary/60 transition-colors"
      />
      <button type="button" onClick={() => (open ? setOpen(false) : (setView("hour"), setOpen(true)))}
        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground/70 hover:text-foreground transition-colors"
        aria-label="Open time picker">
        <Clock size={15} />
      </button>

      {open && (
        <div className="absolute z-30 left-0 right-0 top-full mt-1.5 border border-border bg-card shadow-lg p-3 min-w-[260px]">

          {/* breadcrumb + AM/PM */}
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-1.5">
              <button type="button" onClick={() => setView("hour")}
                className={`font-mono text-[11px] ${view === "hour" ? "text-foreground" : "text-muted-foreground/60 hover:text-muted-foreground"}`}>
                {pad(value.hour12)}h
              </button>
              <span className="text-muted-foreground/30 text-[10px]">›</span>
              <button type="button" onClick={() => setView("minute")}
                className={`font-mono text-[11px] ${view === "minute" ? "text-foreground" : "text-muted-foreground/60 hover:text-muted-foreground"}`}>
                {pad(value.minute)}m
              </button>
            </div>
            <div className="flex border border-border">
              {(["AM", "PM"] as const).map((ap) => {
                const on = ap === "PM" ? value.isPM : !value.isPM;
                return (
                  <button key={ap} type="button" onClick={() => setMeridiem(ap === "PM")}
                    className={`px-2.5 py-1 font-mono text-[10px] tracking-[0.1em] transition-colors ${
                      on ? "bg-foreground text-background" : "text-muted-foreground hover:text-foreground"
                    }`}>{ap}</button>
                );
              })}
            </div>
          </div>

          {/* HOURS */}
          {view === "hour" && (
            <div className="grid grid-cols-4 gap-1">
              {HOURS.map((h) => (
                <button key={h} type="button" onClick={() => pickHour(h)}
                  className={`${cell} ${
                    h === value.hour12 ? "bg-foreground text-background border-foreground"
                      : "border-transparent text-foreground hover:bg-secondary/70 hover:border-border"
                  }`}>{pad(h)}</button>
              ))}
            </div>
          )}

          {/* MINUTES */}
          {view === "minute" && (
            <>
              <div className="grid grid-cols-4 gap-1">
                {MIN_STEPS.map((m) => (
                  <button key={m} type="button" onClick={() => pickMinute(m)}
                    className={`${cell} ${
                      m === value.minute ? "bg-foreground text-background border-foreground"
                        : "border-transparent text-foreground hover:bg-secondary/70 hover:border-border"
                    }`}>{pad(m)}</button>
                ))}
              </div>
              <p className="font-mono text-[9px] tracking-[0.1em] text-muted-foreground/50 text-center mt-2.5">
                need an exact minute? just type it above
              </p>
            </>
          )}
        </div>
      )}
    </div>
  );
};

export default TimePicker;
