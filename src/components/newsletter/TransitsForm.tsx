import { Plus, Trash2 } from "lucide-react";
import { NewsletterData, Transit } from "@/types/newsletter";

interface Props {
  data: NewsletterData;
  onChange: (data: NewsletterData) => void;
}

const TransitsForm = ({ data, onChange }: Props) => {
  const updateTransit = (index: number, field: keyof Transit, value: string) => {
    const transits = [...data.transits];
    transits[index] = { ...transits[index], [field]: value };
    onChange({ ...data, transits });
  };

  const addTransit = () => {
    onChange({
      ...data,
      transits: [...data.transits, { planet: "", sign: "", dateEst: "", timeEst: "", dateIst: "", timeIst: "", description: "" }],
    });
  };

  const removeTransit = (index: number) => {
    if (data.transits.length <= 1) return;
    onChange({ ...data, transits: data.transits.filter((_, i) => i !== index) });
  };

  return (
    <div className="space-y-6">
      <div>
        <label className="font-mono text-[10px] tracking-[0.2em] uppercase text-muted-foreground mb-2 block">
          Week Label
        </label>
        <input
          type="text"
          placeholder="e.g., March 3 – March 9, 2026"
          value={data.weekLabel}
          onChange={(e) => onChange({ ...data, weekLabel: e.target.value })}
          className="w-full px-4 py-2.5 bg-secondary border border-border font-body text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring"
        />
      </div>

      {data.transits.map((transit, i) => (
        <div key={i} className="border border-border p-5 space-y-3 relative">
          <div className="flex items-center justify-between mb-2">
            <span className="font-mono text-[9px] tracking-[0.2em] uppercase text-muted-foreground">
              Transit {i + 1}
            </span>
            {data.transits.length > 1 && (
              <button onClick={() => removeTransit(i)} className="text-muted-foreground hover:text-destructive transition-colors">
                <Trash2 size={14} />
              </button>
            )}
          </div>
          <div className="grid grid-cols-2 gap-3">
            <input placeholder="Planet" value={transit.planet} onChange={(e) => updateTransit(i, "planet", e.target.value)}
              className="px-3 py-2 bg-secondary border border-border font-body text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring" />
            <input placeholder="Sign" value={transit.sign} onChange={(e) => updateTransit(i, "sign", e.target.value)}
              className="px-3 py-2 bg-secondary border border-border font-body text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <input placeholder="Date (EST)" value={transit.dateEst} onChange={(e) => updateTransit(i, "dateEst", e.target.value)}
              className="px-3 py-2 bg-secondary border border-border font-body text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring" />
            <input placeholder="Time (EST)" value={transit.timeEst} onChange={(e) => updateTransit(i, "timeEst", e.target.value)}
              className="px-3 py-2 bg-secondary border border-border font-body text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <input placeholder="Date (IST)" value={transit.dateIst} onChange={(e) => updateTransit(i, "dateIst", e.target.value)}
              className="px-3 py-2 bg-secondary border border-border font-body text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring" />
            <input placeholder="Time (IST)" value={transit.timeIst} onChange={(e) => updateTransit(i, "timeIst", e.target.value)}
              className="px-3 py-2 bg-secondary border border-border font-body text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring" />
          </div>
          <textarea placeholder="Description" value={transit.description} onChange={(e) => updateTransit(i, "description", e.target.value)} rows={2}
            className="w-full px-3 py-2 bg-secondary border border-border font-body text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring resize-none" />
        </div>
      ))}

      <button onClick={addTransit} className="flex items-center gap-2 font-mono text-[10px] tracking-[0.15em] uppercase text-muted-foreground hover:text-foreground transition-colors">
        <Plus size={14} /> Add Transit
      </button>

      <div>
        <label className="font-mono text-[10px] tracking-[0.2em] uppercase text-muted-foreground mb-2 block">
          Timezone Guide
        </label>
        <textarea
          placeholder="Add any timezone conversion notes or tips here..."
          value={data.timezoneGuide}
          onChange={(e) => onChange({ ...data, timezoneGuide: e.target.value })}
          rows={3}
          className="w-full px-4 py-2.5 bg-secondary border border-border font-body text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring resize-none"
        />
      </div>
    </div>
  );
};

export default TransitsForm;
