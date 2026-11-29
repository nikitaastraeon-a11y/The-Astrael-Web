import React, { useState } from "react";
import { Plus, Trash2, Calendar, Tag, AlertCircle, Sparkles, Heart, Briefcase, Plane, Baby, Activity, GraduationCap, DollarSign } from "lucide-react";
import { LifeEvent } from "@/lib/rectificationEngine";

interface EventManagerProps {
  events: LifeEvent[];
  onAddEvent: (ev: LifeEvent) => void;
  onRemoveEvent: (id: string) => void;
  theme?: "light" | "dark";
  className?: string;
}

const EVENT_CATEGORIES = [
  { id: "marriage", label: "Marriage / Union", icon: Heart, defaultAspect: "7th House, Venus/Jupiter" },
  { id: "career", label: "Career / Promotion", icon: Briefcase, defaultAspect: "10th House, Sun/Saturn" },
  { id: "relocation", label: "Relocation / Move", icon: Plane, defaultAspect: "4th House, Moon/Jupiter" },
  { id: "child", label: "Birth of Child", icon: Baby, defaultAspect: "5th House, Moon/Jupiter" },
  { id: "surgery", label: "Surgery / Recovery", icon: Activity, defaultAspect: "8th/6th House, Mars/Saturn" },
  { id: "education", label: "Graduation / Degree", icon: GraduationCap, defaultAspect: "9th House, Mercury/Jupiter" },
  { id: "financial", label: "Major Financial Influx", icon: DollarSign, defaultAspect: "2nd/11th House, Jupiter" },
  { id: "other", label: "Custom Life Milestone", icon: Sparkles, defaultAspect: "Angles & Luminaries" },
];

export default function EventManager({
  events,
  onAddEvent,
  onRemoveEvent,
  theme = "light",
  className = "",
}: EventManagerProps) {
  const [showAddForm, setShowAddForm] = useState(false);
  const [name, setName] = useState("");
  const [date, setDate] = useState("");
  const [category, setCategory] = useState<LifeEvent["category"]>("career");
  const [weight, setWeight] = useState(1.0);

  const isLight = theme === "light";

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !date) return;

    onAddEvent({
      id: `ev-${Date.now()}`,
      name: name.trim(),
      category,
      date,
      weight,
    });

    setName("");
    setDate("");
    setShowAddForm(false);
  };

  return (
    <div className={`space-y-3 ${className}`}>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className={`text-xs font-mono uppercase tracking-wider font-bold ${isLight ? "text-stone-700" : "text-slate-400"}`}>
            Life Milestone Footprints
          </span>
          <span
            className={`text-xs font-mono px-2 py-0.5 rounded-full font-bold ${
              isLight ? "bg-[#ffeda8] text-[#111111]" : "bg-slate-800 text-sky-400 border border-slate-700"
            }`}
          >
            {events.length}
          </span>
        </div>

        <button
          type="button"
          onClick={() => setShowAddForm(!showAddForm)}
          className={`text-xs font-bold px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition shadow-xs ${
            isLight
              ? "bg-[#111111] text-white hover:bg-[#da1884]"
              : "bg-sky-500/10 hover:bg-sky-500/20 text-sky-300 border border-sky-500/30"
          }`}
        >
          <Plus className="w-3.5 h-3.5" />
          Add Event
        </button>
      </div>

      {/* Add Form */}
      {showAddForm && (
        <form
          onSubmit={handleSubmit}
          className={`p-4 rounded-xl space-y-3 shadow-md animate-in fade-in border ${
            isLight
              ? "bg-white border-[#da1884]/30 text-[#111111]"
              : "bg-slate-900 border-sky-500/30 text-white"
          }`}
        >
          <div className="text-xs font-bold flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-[#da1884]" /> Add Key Milestone Date
          </div>

          <div>
            <label className="text-[10px] font-mono uppercase tracking-wider text-stone-500 block mb-1">
              Event Description
            </label>
            <input
              type="text"
              placeholder="e.g. Wedding Ceremony, Moved to New York, Big Promotion"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className={`w-full text-xs rounded-lg px-3 py-2 border transition focus:outline-none ${
                isLight
                  ? "bg-[#faf9f6] border-stone-300 focus:border-[#da1884] text-[#111111]"
                  : "bg-slate-950 border-slate-800 focus:border-sky-500 text-slate-200"
              }`}
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="text-[10px] font-mono uppercase tracking-wider text-stone-500 block mb-1">
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as any)}
                className={`w-full text-xs rounded-lg px-2.5 py-2 border transition capitalize focus:outline-none ${
                  isLight
                    ? "bg-[#faf9f6] border-stone-300 focus:border-[#da1884] text-[#111111]"
                    : "bg-slate-950 border-slate-800 focus:border-sky-500 text-slate-200"
                }`}
              >
                {EVENT_CATEGORIES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-[10px] font-mono uppercase tracking-wider text-stone-500 block mb-1">
                Exact Date
              </label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className={`w-full text-xs rounded-lg px-2.5 py-2 border transition focus:outline-none ${
                  isLight
                    ? "bg-[#faf9f6] border-stone-300 focus:border-[#da1884] text-[#111111]"
                    : "bg-slate-950 border-slate-800 focus:border-sky-500 text-slate-200"
                }`}
                required
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="text-xs px-3 py-1.5 text-stone-500 hover:text-[#111111] transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="text-xs font-bold px-4 py-1.5 bg-[#111111] text-white hover:bg-[#da1884] rounded-lg transition shadow-xs"
            >
              Save Milestone
            </button>
          </div>
        </form>
      )}

      {/* Events List */}
      <div className="space-y-1.5 max-h-60 overflow-y-auto pr-1">
        {events.length === 0 ? (
          <div className="text-center py-6 border border-dashed border-stone-300 rounded-xl text-stone-400 text-xs">
            No events added yet. Add at least 3 life milestones to calibrate your birth time.
          </div>
        ) : (
          events.map((ev, idx) => (
            <div
              key={ev.id}
              className={`flex items-center justify-between p-2.5 rounded-xl border transition group ${
                isLight
                  ? "bg-white border-stone-200/80 hover:border-stone-300 shadow-2xs"
                  : "bg-slate-900/60 border-slate-800/70 hover:border-slate-700"
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <span
                  className={`w-5 h-5 rounded-full text-[10px] font-mono flex items-center justify-center font-bold flex-shrink-0 ${
                    isLight ? "bg-[#fce7f3] text-[#da1884]" : "bg-slate-800 text-slate-400"
                  }`}
                >
                  {idx + 1}
                </span>
                <div className="min-w-0">
                  <div className={`text-xs font-bold truncate ${isLight ? "text-[#111111]" : "text-slate-200"}`}>
                    {ev.name}
                  </div>
                  <div className="text-[10px] text-stone-500 flex items-center gap-2 mt-0.5">
                    <span className="capitalize font-semibold text-[#da1884]">{ev.category}</span>
                    <span>•</span>
                    <span className="font-mono">{ev.date}</span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onRemoveEvent(ev.id)}
                title="Remove event"
                className="opacity-0 group-hover:opacity-100 text-stone-400 hover:text-rose-500 p-1.5 transition"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
