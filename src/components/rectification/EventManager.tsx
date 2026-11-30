import React, { useState } from "react";
import { Plus, Trash2, Sparkles, Heart, Briefcase, Plane, Baby, Activity, GraduationCap, DollarSign } from "lucide-react";
import { LifeEvent } from "@/lib/rectificationEngine";

interface EventManagerProps {
  events: LifeEvent[];
  onAddEvent: (ev: LifeEvent) => void;
  onRemoveEvent: (id: string) => void;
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

// Site theme only (token classes): follows the Navbar light/dark toggle.
export default function EventManager({
  events,
  onAddEvent,
  onRemoveEvent,
  className = "",
}: EventManagerProps) {
  const [showAddForm, setShowAddForm] = useState(false);
  const [name, setName] = useState("");
  const [date, setDate] = useState("");
  const [category, setCategory] = useState<LifeEvent["category"]>("career");
  const [weight, setWeight] = useState(1.0);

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
    <div className={`space-y-3 text-foreground ${className}`}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="al-label">Life milestone footprints</span>
          <span className="al-badge al-num">{events.length}</span>
        </div>

        <button type="button" onClick={() => setShowAddForm(!showAddForm)} className="al-btn al-ghost al-sm">
          <Plus className="w-3.5 h-3.5" />
          Add event
        </button>
      </div>

      {/* Add Form */}
      {showAddForm && (
        <form onSubmit={handleSubmit} className="p-4 space-y-3 border border-al-line bg-background">
          <div className="text-sm font-bold">Add key milestone date</div>

          <div>
            <label className="al-label mb-1">Event description</label>
            <input
              type="text"
              placeholder="e.g. Wedding Ceremony, Moved to New York, Big Promotion"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="al-input"
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="al-label mb-1">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as any)}
                className="al-input capitalize"
              >
                {EVENT_CATEGORIES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="al-label mb-1">Exact date</label>
              <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="al-input" required />
            </div>
          </div>

          <div className="flex items-center justify-end gap-4 pt-1">
            <button type="button" onClick={() => setShowAddForm(false)} className="al-link text-sm">
              Cancel
            </button>
            <button type="submit" className="al-btn al-ghost al-sm">
              Save milestone
            </button>
          </div>
        </form>
      )}

      {/* Events List */}
      <div className="space-y-1.5 max-h-60 overflow-y-auto pr-1">
        {events.length === 0 ? (
          <div className="text-center py-6 px-3 border border-dashed border-al-line text-muted-foreground text-xs">
            No events added yet. Add at least 3 life milestones to calibrate your birth time.
          </div>
        ) : (
          events.map((ev, idx) => (
            <div
              key={ev.id}
              className="flex items-center justify-between p-2.5 border border-al-line bg-background hover:border-al-muted transition-colors group"
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className="al-num w-5 text-[11px] text-al-gold flex-shrink-0 text-center">{idx + 1}</span>
                <div className="min-w-0">
                  <div className="text-sm font-semibold truncate">{ev.name}</div>
                  <div className="text-[11px] text-muted-foreground flex items-center gap-2 mt-0.5">
                    <span className="capitalize font-semibold text-al-gold">{ev.category}</span>
                    <span>·</span>
                    <span className="al-num">{ev.date}</span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onRemoveEvent(ev.id)}
                title="Remove event"
                className="sm:opacity-0 sm:group-hover:opacity-100 focus-visible:opacity-100 text-muted-foreground hover:text-foreground p-1.5 transition"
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
