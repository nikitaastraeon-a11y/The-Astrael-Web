import { Plus, Trash2 } from "lucide-react";
import { NewsletterData } from "@/types/newsletter";

interface Props {
  data: NewsletterData;
  onChange: (data: NewsletterData) => void;
}

const DosAndDontsForm = ({ data, onChange }: Props) => {
  const { dosAndDonts } = data;

  const updateDo = (index: number, value: string) => {
    const dos = [...dosAndDonts.dos];
    dos[index] = value;
    onChange({ ...data, dosAndDonts: { ...dosAndDonts, dos } });
  };

  const updateDont = (index: number, value: string) => {
    const donts = [...dosAndDonts.donts];
    donts[index] = value;
    onChange({ ...data, dosAndDonts: { ...dosAndDonts, donts } });
  };

  const addDo = () => onChange({ ...data, dosAndDonts: { ...dosAndDonts, dos: [...dosAndDonts.dos, ""] } });
  const addDont = () => onChange({ ...data, dosAndDonts: { ...dosAndDonts, donts: [...dosAndDonts.donts, ""] } });

  const removeDo = (i: number) => {
    if (dosAndDonts.dos.length <= 1) return;
    onChange({ ...data, dosAndDonts: { ...dosAndDonts, dos: dosAndDonts.dos.filter((_, idx) => idx !== i) } });
  };

  const removeDont = (i: number) => {
    if (dosAndDonts.donts.length <= 1) return;
    onChange({ ...data, dosAndDonts: { ...dosAndDonts, donts: dosAndDonts.donts.filter((_, idx) => idx !== i) } });
  };

  return (
    <div className="space-y-8">
      {/* Dos */}
      <div className="space-y-4">
        <p className="font-mono text-[10px] tracking-[0.2em] uppercase text-foreground">✓ Do's of the Week</p>
        {dosAndDonts.dos.map((item, i) => (
          <div key={i} className="flex items-center gap-2">
            <input placeholder={`Do #${i + 1}`} value={item} onChange={(e) => updateDo(i, e.target.value)}
              className="flex-1 px-3 py-2 bg-secondary border border-border font-body text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring" />
            {dosAndDonts.dos.length > 1 && (
              <button onClick={() => removeDo(i)} className="text-muted-foreground hover:text-destructive transition-colors">
                <Trash2 size={14} />
              </button>
            )}
          </div>
        ))}
        <button onClick={addDo} className="flex items-center gap-2 font-mono text-[10px] tracking-[0.15em] uppercase text-muted-foreground hover:text-foreground transition-colors">
          <Plus size={14} /> Add Do
        </button>
      </div>

      {/* Donts */}
      <div className="space-y-4">
        <p className="font-mono text-[10px] tracking-[0.2em] uppercase text-foreground">✕ Don'ts of the Week</p>
        {dosAndDonts.donts.map((item, i) => (
          <div key={i} className="flex items-center gap-2">
            <input placeholder={`Don't #${i + 1}`} value={item} onChange={(e) => updateDont(i, e.target.value)}
              className="flex-1 px-3 py-2 bg-secondary border border-border font-body text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring" />
            {dosAndDonts.donts.length > 1 && (
              <button onClick={() => removeDont(i)} className="text-muted-foreground hover:text-destructive transition-colors">
                <Trash2 size={14} />
              </button>
            )}
          </div>
        ))}
        <button onClick={addDont} className="flex items-center gap-2 font-mono text-[10px] tracking-[0.15em] uppercase text-muted-foreground hover:text-foreground transition-colors">
          <Plus size={14} /> Add Don't
        </button>
      </div>

      {/* Motivation */}
      <div>
        <label className="font-mono text-[10px] tracking-[0.2em] uppercase text-muted-foreground mb-2 block">
          Weekly Motivation
        </label>
        <textarea
          placeholder="An inspiring quote or motivational message for the week..."
          value={dosAndDonts.motivation}
          onChange={(e) => onChange({ ...data, dosAndDonts: { ...dosAndDonts, motivation: e.target.value } })}
          rows={4}
          className="w-full px-4 py-2.5 bg-secondary border border-border font-body text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring resize-none"
        />
      </div>
    </div>
  );
};

export default DosAndDontsForm;
