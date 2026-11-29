import { useEffect, useRef, useState } from "react";
import { CalendarDays, ChevronLeft, ChevronRight } from "lucide-react";

/**
 * DatePicker — type a date directly (DD/MM/YYYY) or pick it in a stepped grid:
 * Year → Month → Day, each laid out as a no-scroll grid. Built for birthdates
 * (deep year ranges) and styled for the B&W theme.
 */

const MONTHS_SHORT = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const WEEKDAYS = ["S", "M", "T", "W", "T", "F", "S"];

export interface DateValue { day: number; month: number; year: number; }

interface Props {
  value: DateValue;
  onChange: (v: DateValue) => void;
  yearMin?: number;
  yearMax?: number;
}

type View = "years" | "months" | "days";

const pad = (n: number) => String(n).padStart(2, "0");
const daysIn = (m: number, y: number) => new Date(y, m, 0).getDate();
const firstWeekday = (m: number, y: number) => new Date(y, m - 1, 1).getDay();

import { parseFlexibleDate } from "@/lib/birthsky/dateTime";

const DatePicker = ({ value, onChange, yearMin = 1900, yearMax = 2030 }: Props) => {
  const isSet = value.day > 0 && value.month > 0 && value.year > 0;
  const [open, setOpen] = useState(false);
  const [view, setView] = useState<View>("years");
  const [text, setText] = useState(isSet ? `${pad(value.day)}/${pad(value.month)}/${value.year}` : "");
  const [yearPage, setYearPage] = useState(Math.floor(((value.year || 2000) - yearMin) / 16) * 16 + yearMin);
  const ref = useRef<HTMLDivElement>(null);

  // keep text in sync when value changes externally
  useEffect(() => {
    if (value.day > 0 && value.month > 0 && value.year > 0) {
      setText(`${pad(value.day)}/${pad(value.month)}/${value.year}`);
    } else {
      setText("");
    }
  }, [value.day, value.month, value.year]);

  // click-outside
  useEffect(() => {
    const onDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, []);

  const openPicker = () => {
    setView("years");
    setYearPage(Math.floor(((value.year || 2000) - yearMin) / 16) * 16 + yearMin);
    setOpen(true);
  };

  const commitText = (raw: string) => {
    const parsed = parseFlexibleDate(raw, yearMin, yearMax);
    if (parsed) {
      onChange(parsed);
      setText(`${pad(parsed.day)}/${pad(parsed.month)}/${parsed.year}`);
      return;
    }
    // revert on invalid
    if (value.day > 0 && value.month > 0 && value.year > 0) {
      setText(`${pad(value.day)}/${pad(value.month)}/${value.year}`);
    } else {
      setText("");
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    const pasted = e.clipboardData.getData("text");
    if (!pasted) return;
    const parsed = parseFlexibleDate(pasted, yearMin, yearMax);
    if (parsed) {
      e.preventDefault();
      onChange(parsed);
      setText(`${pad(parsed.day)}/${pad(parsed.month)}/${parsed.year}`);
      setOpen(false);
    }
  };

  const pickYear = (y: number) => { onChange({ ...value, year: y }); setView("months"); };
  const pickMonth = (m: number) => {
    const dd = Math.min(value.day, daysIn(m, value.year));
    onChange({ ...value, month: m, day: dd });
    setView("days");
  };
  const pickDay = (d: number) => { onChange({ ...value, day: d }); setOpen(false); };

  const years = Array.from({ length: 16 }, (_, i) => yearPage + i).filter((y) => y <= yearMax);

  const btn = "font-mono text-[13px] flex items-center justify-center transition-colors";

  return (
    <div className="relative" ref={ref}>
      {/* typeable input */}
      <input
        type="text"
        value={text}
        placeholder="DD / MM / YYYY"
        onChange={(e) => setText(e.target.value)}
        onPaste={handlePaste}
        onBlur={(e) => commitText(e.target.value)}
        onKeyDown={(e) => { if (e.key === "Enter") { commitText(text); setOpen(false); } }}
        onFocus={openPicker}
        className="w-full bg-secondary/40 border border-border pl-3.5 pr-10 py-3 font-mono text-sm text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:border-foreground/60 focus:bg-secondary/60 transition-colors"
      />
      <button type="button" onClick={() => (open ? setOpen(false) : openPicker())}
        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground/70 hover:text-foreground transition-colors"
        aria-label="Open calendar">
        <CalendarDays size={15} />
      </button>

      {/* popover */}
      {open && (
        <div className="absolute z-30 left-0 right-0 top-full mt-1.5 border border-border bg-card shadow-lg p-3 min-w-[280px]">

          {/* step indicator */}
          <div className="flex items-center justify-center gap-1.5 mb-3">
            {(["years", "months", "days"] as View[]).map((v, i) => (
              <div key={v} className="flex items-center gap-1.5">
                <button type="button" onClick={() => setView(v)}
                  className={`font-mono text-[9px] tracking-[0.12em] uppercase transition-colors ${
                    view === v ? "text-foreground" : "text-muted-foreground/50 hover:text-muted-foreground"
                  }`}>
                  {v === "years" ? value.year : v === "months" ? MONTHS_SHORT[value.month - 1] : pad(value.day)}
                </button>
                {i < 2 && <span className="text-muted-foreground/30 text-[9px]">›</span>}
              </div>
            ))}
          </div>

          {/* YEARS */}
          {view === "years" && (
            <>
              <div className="flex items-center justify-between mb-2">
                <button type="button" onClick={() => setYearPage((p) => Math.max(yearMin, p - 16))}
                  disabled={yearPage <= yearMin}
                  className="text-muted-foreground hover:text-foreground disabled:opacity-30 transition-colors">
                  <ChevronLeft size={15} />
                </button>
                <span className="font-mono text-[10px] tracking-[0.15em] uppercase text-muted-foreground">
                  {yearPage} – {Math.min(yearPage + 15, yearMax)}
                </span>
                <button type="button" onClick={() => setYearPage((p) => Math.min(yearMax - 15, p + 16))}
                  disabled={yearPage + 16 > yearMax}
                  className="text-muted-foreground hover:text-foreground disabled:opacity-30 transition-colors">
                  <ChevronRight size={15} />
                </button>
              </div>
              <div className="grid grid-cols-4 gap-1">
                {years.map((y) => (
                  <button key={y} type="button" onClick={() => pickYear(y)}
                    className={`${btn} py-2 border ${
                      y === value.year ? "bg-foreground text-background border-foreground"
                        : "border-transparent text-foreground hover:bg-secondary/70 hover:border-border"
                    }`}>{y}</button>
                ))}
              </div>
            </>
          )}

          {/* MONTHS */}
          {view === "months" && (
            <div className="grid grid-cols-3 gap-1">
              {MONTHS_SHORT.map((m, i) => (
                <button key={m} type="button" onClick={() => pickMonth(i + 1)}
                  className={`${btn} py-2.5 border ${
                    i + 1 === value.month ? "bg-foreground text-background border-foreground"
                      : "border-transparent text-foreground hover:bg-secondary/70 hover:border-border"
                  }`}>{m}</button>
              ))}
            </div>
          )}

          {/* DAYS */}
          {view === "days" && (
            <>
              <div className="grid grid-cols-7 gap-1 mb-1">
                {WEEKDAYS.map((w, i) => (
                  <span key={i} className="font-mono text-[9px] text-muted-foreground/50 text-center py-1">{w}</span>
                ))}
              </div>
              <div className="grid grid-cols-7 gap-1">
                {Array.from({ length: firstWeekday(value.month, value.year) }).map((_, i) => (
                  <span key={`b${i}`} />
                ))}
                {Array.from({ length: daysIn(value.month, value.year) }, (_, i) => i + 1).map((d) => (
                  <button key={d} type="button" onClick={() => pickDay(d)}
                    className={`${btn} aspect-square border ${
                      d === value.day ? "bg-foreground text-background border-foreground"
                        : "border-transparent text-foreground hover:bg-secondary/70 hover:border-border"
                    }`}>{d}</button>
                ))}
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
};

export default DatePicker;
