import { Plus, Trash2 } from "lucide-react";
import { NewsletterData, LuckyTime } from "@/types/newsletter";

interface Props {
  data: NewsletterData;
  onChange: (data: NewsletterData) => void;
}

const LuckyTimesForm = ({ data, onChange }: Props) => {
  const update = (index: number, field: keyof LuckyTime, value: string) => {
    const luckyTimes = [...data.luckyTimes];
    luckyTimes[index] = { ...luckyTimes[index], [field]: value };
    onChange({ ...data, luckyTimes });
  };

  const add = () => {
    onChange({ ...data, luckyTimes: [...data.luckyTimes, { category: "", time: "", description: "" }] });
  };

  const remove = (index: number) => {
    if (data.luckyTimes.length <= 1) return;
    onChange({ ...data, luckyTimes: data.luckyTimes.filter((_, i) => i !== index) });
  };

  return (
    <div className="space-y-6">
      <p className="font-body text-sm text-muted-foreground">
        Add lucky times, events, and auspicious moments for the week.
      </p>

      {data.luckyTimes.map((entry, i) => (
        <div key={i} className="border border-border p-5 space-y-3 relative">
          <div className="flex items-center justify-between mb-2">
            <span className="font-mono text-[9px] tracking-[0.2em] uppercase text-muted-foreground">
              Entry {i + 1}
            </span>
            {data.luckyTimes.length > 1 && (
              <button onClick={() => remove(i)} className="text-muted-foreground hover:text-destructive transition-colors">
                <Trash2 size={14} />
              </button>
            )}
          </div>
          <div className="grid grid-cols-2 gap-3">
            <input placeholder="Category (e.g., Love, Finance)" value={entry.category} onChange={(e) => update(i, "category", e.target.value)}
              className="px-3 py-2 bg-secondary border border-border font-body text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring" />
            <input placeholder="Lucky time" value={entry.time} onChange={(e) => update(i, "time", e.target.value)}
              className="px-3 py-2 bg-secondary border border-border font-body text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring" />
          </div>
          <textarea placeholder="Description" value={entry.description} onChange={(e) => update(i, "description", e.target.value)} rows={2}
            className="w-full px-3 py-2 bg-secondary border border-border font-body text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring resize-none" />
        </div>
      ))}

      <button onClick={add} className="flex items-center gap-2 font-mono text-[10px] tracking-[0.15em] uppercase text-muted-foreground hover:text-foreground transition-colors">
        <Plus size={14} /> Add Lucky Time
      </button>
    </div>
  );
};

export default LuckyTimesForm;
