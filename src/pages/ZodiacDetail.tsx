import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { zodiacSigns } from "@/data/zodiacData";
import ConstellationSVG from "@/components/ConstellationSVG";
import AstroSymbolSVG from "@/components/AstroSymbolSVG";
import { rashiNames } from "./Horoscope";
import DailyHoroscope from "@/components/DailyHoroscope";

const ZodiacDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const sign = zodiacSigns.find((s) => s.id === id);

  if (!sign) {
    return (
      <div className="al-studio">
        <p className="text-muted-foreground text-sm">Sign not found</p>
      </div>
    );
  }

  return (
    <div className="al-studio">
      <button type="button" onClick={() => navigate("/horoscope")} className="inline-flex items-center gap-2 text-sm mb-8">
        <ArrowLeft size={15} />
        <span className="al-link">Back to horoscope</span>
      </button>

      <div className="grid md:grid-cols-[minmax(0,1fr)_minmax(0,22rem)] gap-8 items-start mb-12">
        <header className="al-studio-head mb-0">
          <p className="al-eyebrow">{sign.name} · Vedic Moon sign</p>
          <h1 className="flex items-center gap-4">
            <AstroSymbolSVG signId={sign.id} size={44} className="text-foreground shrink-0" />
            {rashiNames[zodiacSigns.indexOf(sign)]}
          </h1>
          <p>{sign.nature}</p>
        </header>
        <div className="al-canvas">
          <ConstellationSVG stars={sign.stars} lines={sign.lines} size={280} animate={true} />
        </div>
      </div>

      <div className="max-w-3xl">
        <dl className="grid grid-cols-3 border border-border bg-card mb-12">
          <div className="p-4 sm:p-6 border-r border-border">
            <dt className="al-label mb-2">Element</dt>
            <dd className="text-lg font-bold text-foreground">{sign.element}</dd>
          </div>
          <div className="p-4 sm:p-6 border-r border-border">
            <dt className="al-label mb-2">Ruling planet</dt>
            <dd className="text-lg font-bold text-foreground">{sign.rulingPlanet}</dd>
          </div>
          <div className="p-4 sm:p-6">
            <dt className="al-label mb-2">Symbol</dt>
            <dd><AstroSymbolSVG signId={sign.id} size={28} className="text-foreground" /></dd>
          </div>
        </dl>

        <div className="grid md:grid-cols-2 gap-10 mb-12">
          <div>
            <h2 className="al-label mb-4">Strengths</h2>
            <div className="flex flex-wrap gap-2">
              {sign.traits.map((trait) => (
                <span key={trait} className="al-badge">{trait}</span>
              ))}
            </div>
          </div>
          <div>
            <h2 className="al-label mb-4">Weaknesses</h2>
            <div className="flex flex-wrap gap-2">
              {sign.weaknesses.map((w) => (
                <span key={w} className="al-badge text-muted-foreground">{w}</span>
              ))}
            </div>
          </div>
        </div>

        <DailyHoroscope signId={sign.id} signName={sign.name} />

        <div className="pt-8 border-t border-border">
          <button type="button" onClick={() => navigate("/horoscope")} className="al-link text-sm">
            Explore all signs
          </button>
        </div>
      </div>
    </div>
  );
};

export default ZodiacDetail;
