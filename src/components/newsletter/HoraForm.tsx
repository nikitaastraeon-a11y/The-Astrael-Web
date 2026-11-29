import { Plus, Trash2 } from "lucide-react";
import { NewsletterData, HoraEntry } from "@/types/newsletter";

interface Props {
  data: NewsletterData;
  onChange: (data: NewsletterData) => void;
}

const HoraForm = ({ data, onChange }: Props) => {
  const update = (index: number, field: keyof HoraEntry, value: string) => {
    const horaEntries = [...data.horaEntries];
    horaEntries[index] = { ...horaEntries[index], [field]: value };
    onChange({ ...data, horaEntries });
  };

  const add = () => {
    onChange({ ...data, horaEntries: [...data.horaEntries, { time: "", planet: "", significance: "" }] });
  };

  const remove = (index: number) => {
    if (data.horaEntries.length <= 1) return;
    onChange({ ...data, horaEntries: data.horaEntries.filter((_, i) => i !== index) });
  };

  return (
    <div className="space-y-6">
      <p className="font-body text-sm text-muted-foreground">
        Add planetary hora timings and their significance for the week.
      </p>

      {data.horaEntries.map((entry, i) => (
        <div key={i} className="border border-border p-5 space-y-3 relative">
          <div className="flex items-center justify-between mb-2">
            <span className="font-mono text-[9px] tracking-[0.2em] uppercase text-muted-foreground">
              Hora {i + 1}
            </span>
            {data.horaEntries.length > 1 && (
              <button onClick={() => remove(i)} className="text-muted-foreground hover:text-destructive transition-colors">
                <Trash2 size={14} />
              </button>
            )}
          </div>
          <div className="grid grid-cols-2 gap-3">
            <input placeholder="Time slot" value={entry.time} onChange={(e) => update(i, "time", e.target.value)}
              className="px-3 py-2 bg-secondary border border-border font-body text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring" />
            <input placeholder="Ruling Planet" value={entry.planet} onChange={(e) => update(i, "planet", e.target.value)}
              className="px-3 py-2 bg-secondary border border-border font-body text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring" />
          </div>
          <textarea placeholder="Significance / Best activities" value={entry.significance} onChange={(e) => update(i, "significance", e.target.value)} rows={2}
            className="w-full px-3 py-2 bg-secondary border border-border font-body text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring resize-none" />
        </div>
      ))}

      <button onClick={add} className="flex items-center gap-2 font-mono text-[10px] tracking-[0.15em] uppercase text-muted-foreground hover:text-foreground transition-colors">
        <Plus size={14} /> Add Hora Entry
      </button>
    </div>
  );
};

export default HoraForm;
