import { NewsletterData } from "@/types/newsletter";

const zodiacSymbols: Record<string, string> = {
  Aries: "♈", Taurus: "♉", Gemini: "♊", Cancer: "♋", Leo: "♌", Virgo: "♍",
  Libra: "♎", Scorpio: "♏", Sagittarius: "♐", Capricorn: "♑", Aquarius: "♒", Pisces: "♓",
};

interface Props {
  data: NewsletterData;
  onChange: (data: NewsletterData) => void;
}

const HoroscopesForm = ({ data, onChange }: Props) => {
  const update = (index: number, value: string) => {
    const signHoroscopes = [...data.signHoroscopes];
    signHoroscopes[index] = { ...signHoroscopes[index], horoscope: value };
    onChange({ ...data, signHoroscopes });
  };

  return (
    <div className="space-y-5">
      <p className="font-body text-sm text-muted-foreground">
        Write a short weekly horoscope for each zodiac sign.
      </p>

      {data.signHoroscopes.map((entry, i) => (
        <div key={entry.sign} className="border border-border p-4 space-y-2">
          <div className="flex items-center gap-2">
            <span className="text-lg">{zodiacSymbols[entry.sign]}</span>
            <span className="font-mono text-[10px] tracking-[0.15em] uppercase text-foreground">
              {entry.sign}
            </span>
          </div>
          <textarea
            placeholder={`Weekly horoscope for ${entry.sign}...`}
            value={entry.horoscope}
            onChange={(e) => update(i, e.target.value)}
            rows={3}
            className="w-full px-3 py-2 bg-secondary border border-border font-body text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring resize-none"
          />
        </div>
      ))}
    </div>
  );
};

export default HoroscopesForm;
