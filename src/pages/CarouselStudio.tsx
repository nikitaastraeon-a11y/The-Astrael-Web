import { useState, useRef } from "react";
import { Download, ArrowRight, Sparkles, Layers, ChevronRight, Check } from "lucide-react";
import Navbar from "@/components/Navbar";
import html2canvas from "html2canvas";
import { toast } from "sonner";

interface ZodiacConfig {
  sign: string;
  suffix: string;
  start: string;
  end: string;
  tag: string;
  head2: string;
  theme1: { title: string; desc: string };
  theme2: { title: string; desc: string };
  theme3: { title: string; desc: string };
  mantra: string;
  images: string[];
}

const ZODIAC_DATA: Record<string, ZodiacConfig> = {
  aries: {
    sign: "aries",
    suffix: "season",
    start: "March 20",
    end: "April 19",
    tag: "I WILL CONFIDENTLY GO IN THE DIRECTION OF MY DREAMS",
    head2: "The Sacred Ignition",
    theme1: { title: "Radical Self-Belief", desc: "No more waiting for permission. The cosmic fire asks you to step into the driver's seat." },
    theme2: { title: "Instinct Over Overthinking", desc: "Move before doubt sets in. Your initial intuition holds the pure unfiltered compass." },
    theme3: { title: "Releasing Stagnant Ties", desc: "Burn away the clutter. Make space for the new vitality arriving with this ingress." },
    mantra: '"Do not tame the fire within you just because others have only learned to live in the cold. Burn with grace, lead with love."',
    images: [
      "https://images.unsplash.com/photo-1518895949257-7621c3c786d7?w=400&q=80",
      "https://images.unsplash.com/photo-1586495777744-4413f21062fa?w=400&q=80",
      "https://images.unsplash.com/photo-1550684848-fac1c5b4e853?w=400&q=80",
      "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=400&q=80",
      "https://images.unsplash.com/photo-1579783902614-a3fb3927b675?w=400&q=80"
    ]
  },
  taurus: {
    sign: "taurus",
    suffix: "season",
    start: "April 20",
    end: "May 20",
    tag: "ROOTED IN PLEASURE, RICH IN PEACE",
    head2: "The Return to Body",
    theme1: { title: "Unapologetic Slowness", desc: "Good things take sacred time. Sink into the sensory richness of right now." },
    theme2: { title: "Financial Devotion", desc: "Honoring what sustains you. Cultivate assets, peace of mind, and quiet luxury." },
    theme3: { title: "Earthy Regeneration", desc: "Let the soil hold your weight. Walk barefoot, taste good food, breathe deeper." },
    mantra: '"To be still is not to be idle; it is to let the roots drink from the underground rivers of peace."',
    images: [
      "https://images.unsplash.com/photo-1509198397868-475647b2a1e5?w=400&q=80",
      "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=400&q=80",
      "https://images.unsplash.com/photo-1507652313519-d4e9174996dd?w=400&q=80",
      "https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?w=400&q=80",
      "https://images.unsplash.com/photo-1578301978693-85fa9c0320b9?w=400&q=80"
    ]
  },
  gemini: {
    sign: "gemini",
    suffix: "season",
    start: "May 21",
    end: "June 20",
    tag: "ENDLESS CURIOSITY, DUAL FREEDOM",
    head2: "The Mind Unbound",
    theme1: { title: "Playful Inquiries", desc: "Ask the questions you were once too timid to voice. Conversation is alchemy." },
    theme2: { title: "Duality as Power", desc: "You do not have to fit inside one container. Embrace your multitude." },
    theme3: { title: "Cross-Pollinating Ideas", desc: "Connect two unrelated worlds. Your creative breakthrough lives in the bridge." },
    mantra: '"The mind is not a vessel to be filled, but a sacred fire to be kindled with every curious glance."',
    images: [
      "https://images.unsplash.com/photo-1455390582262-044cdead277a?w=400&q=80",
      "https://images.unsplash.com/photo-1508746829417-e6f548d8d6ed?w=400&q=80",
      "https://images.unsplash.com/photo-1516962215378-7fa2e137ae93?w=400&q=80",
      "https://images.unsplash.com/photo-1488190211105-8b0e65b80b4e?w=400&q=80",
      "https://images.unsplash.com/photo-1577083552431-6e5fd01aa342?w=400&q=80"
    ]
  },
  cancer: {
    sign: "cancer",
    suffix: "season",
    start: "June 21",
    end: "July 22",
    tag: "SOFT TO TOUCH, IMPOSSIBLE TO FORGET",
    head2: "The Sacred Sanctuary",
    theme1: { title: "Emotional Reverence", desc: "Your sensitivity is not a flaw; it is a hyper-tuned navigational radar." },
    theme2: { title: "Nourishing Your Core", desc: "Build the inner home that no external storm can ever dismantle." },
    theme3: { title: "Maternal Instincts", desc: "Protect your creative seeds like sacred offspring until they are ready." },
    mantra: '"Softness is not weakness. The water wears away the hardest granite stone simply by refusing to harden."',
    images: [
      "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=400&q=80",
      "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=400&q=80",
      "https://images.unsplash.com/photo-1513519245088-0e12902e5a38?w=400&q=80",
      "https://images.unsplash.com/photo-1544717305-2782549b5136?w=400&q=80",
      "https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?w=400&q=80"
    ]
  },
  leo: {
    sign: "leo",
    suffix: "season",
    start: "July 23",
    end: "August 22",
    tag: "BORN TO SHINE WITHOUT APOLOGY",
    head2: "The Sovereign Heart",
    theme1: { title: "Radiant Magnetism", desc: "When you stand fully in your sovereign joy, you give everyone permission to glow." },
    theme2: { title: "Creative Courage", desc: "Put your art out into the world. The world is waiting for your signature warmth." },
    theme3: { title: "Generosity of Spirit", desc: "True royalty is measured by how safe, valued, and elevated others feel near you." },
    mantra: '"You were never meant to hide beneath shadows. Your light was born to warm an entire horizon."',
    images: [
      "https://images.unsplash.com/photo-1507652313519-d4e9174996dd?w=400&q=80",
      "https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?w=400&q=80",
      "https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?w=400&q=80",
      "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=400&q=80",
      "https://images.unsplash.com/photo-1579783902614-a3fb3927b675?w=400&q=80"
    ]
  },
  virgo: {
    sign: "virgo",
    suffix: "season",
    start: "August 23",
    end: "September 22",
    tag: "DEVOTION IN EVERY SINGLE DETAIL",
    head2: "The Sacred Craft",
    theme1: { title: "Micro-Rituals", desc: "The grandest lives are built on quiet, repetitive, loving daily disciplines." },
    theme2: { title: "Holistic Alignment", desc: "Tune the body like an instrument. Cleanse the noise, honor the nervous system." },
    theme3: { title: "Quiet Mastery", desc: "Excellence does not shout. Your devoted attention speaks for itself." },
    mantra: '"Your magic is not perfection, it is devotion. The sacred is hidden inside the quiet noticing."',
    images: [
      "https://images.unsplash.com/photo-1509198397868-475647b2a1e5?w=400&q=80",
      "https://images.unsplash.com/photo-1455390582262-044cdead277a?w=400&q=80",
      "https://images.unsplash.com/photo-1508746829417-e6f548d8d6ed?w=400&q=80",
      "https://images.unsplash.com/photo-1488190211105-8b0e65b80b4e?w=400&q=80",
      "https://images.unsplash.com/photo-1578301978693-85fa9c0320b9?w=400&q=80"
    ]
  },
  libra: {
    sign: "libra",
    suffix: "season",
    start: "September 23",
    end: "October 22",
    tag: "SURROUNDED BY BEAUTY, CENTERED IN GRACE",
    head2: "The Harmonious Mirror",
    theme1: { title: "Relational Devotion", desc: "Every relationship is a cosmic mirror. Who are you becoming in connection?" },
    theme2: { title: "Aesthetic Medicine", desc: "Curate your environment. Harmony around you breeds quiet clarity within." },
    theme3: { title: "Decisive Peace", desc: "Peace is not passive agreement; peace is choosing your boundary with grace." },
    mantra: '"To seek beauty is not shallow; it is the soul recognizing its own reflection in the cosmos."',
    images: [
      "https://images.unsplash.com/photo-1518895949257-7621c3c786d7?w=400&q=80",
      "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=400&q=80",
      "https://images.unsplash.com/photo-1507652313519-d4e9174996dd?w=400&q=80",
      "https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?w=400&q=80",
      "https://images.unsplash.com/photo-1577083552431-6e5fd01aa342?w=400&q=80"
    ]
  },
  scorpio: {
    sign: "scorpio",
    suffix: "season",
    start: "October 23",
    end: "November 21",
    tag: "DEPTH OVER DISTRACTION",
    head2: "The Phoenix Awakening",
    theme1: { title: "Radical Honesty", desc: "Strip away the polite pretenses. Speak the truth your soul has been holding." },
    theme2: { title: "Alchemical Shedding", desc: "Let dead chapters die with honor. The ashes are the richest soil for renewal." },
    theme3: { title: "Unshakeable Power", desc: "When you no longer fear darkness, nothing in this world can manipulate you." },
    mantra: '"I have walked through the underworld of my own fears and returned holding the torch."',
    images: [
      "https://images.unsplash.com/photo-1586495777744-4413f21062fa?w=400&q=80",
      "https://images.unsplash.com/photo-1550684848-fac1c5b4e853?w=400&q=80",
      "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=400&q=80",
      "https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?w=400&q=80",
      "https://images.unsplash.com/photo-1579783902614-a3fb3927b675?w=400&q=80"
    ]
  },
  sagittarius: {
    sign: "sagittarius",
    suffix: "season",
    start: "November 22",
    end: "December 21",
    tag: "NOT ALL WHO WANDER ARE LOST",
    head2: "The Wide Horizon",
    theme1: { title: "Expanding the Map", desc: "Step outside the familiar. Wisdom is discovered at the edge of comfort." },
    theme2: { title: "Philosophical Fire", desc: "What do you truly stand for? Anchor yourself in convictions that set you free." },
    theme3: { title: "Optimism as Medicine", desc: "Faith is not naive; faith is knowing the arrow always finds its target." },
    mantra: '"Aim your arrow at the furthest star. Even in the flight, your wings will find the wind."',
    images: [
      "https://images.unsplash.com/photo-1509198397868-475647b2a1e5?w=400&q=80",
      "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=400&q=80",
      "https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?w=400&q=80",
      "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=400&q=80",
      "https://images.unsplash.com/photo-1578301978693-85fa9c0320b9?w=400&q=80"
    ]
  },
  capricorn: {
    sign: "capricorn",
    suffix: "season",
    start: "December 22",
    end: "January 19",
    tag: "BUILDING AN EMPIRE IN SILENCE",
    head2: "The Mountain Ascent",
    theme1: { title: "Architectural Focus", desc: "Lay one stone with total integrity every day. Time is your greatest collaborator." },
    theme2: { title: "Sovereign Boundaries", desc: "No is a complete sentence. Guard your focus against low-return demands." },
    theme3: { title: "Legacy Over Flattery", desc: "Build what outlasts seasons. The summit is reserved for those who endure." },
    mantra: '"The mountain does not hurry, yet it commands the skyline of the entire world."',
    images: [
      "https://images.unsplash.com/photo-1455390582262-044cdead277a?w=400&q=80",
      "https://images.unsplash.com/photo-1508746829417-e6f548d8d6ed?w=400&q=80",
      "https://images.unsplash.com/photo-1507652313519-d4e9174996dd?w=400&q=80",
      "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=400&q=80",
      "https://images.unsplash.com/photo-1577083552431-6e5fd01aa342?w=400&q=80"
    ]
  },
  aquarius: {
    sign: "aquarius",
    suffix: "season",
    start: "January 20",
    end: "February 18",
    tag: "THE FUTURE BELONGS TO THE VISIONARIES",
    head2: "The Cosmic Architect",
    theme1: { title: "Authentic Oddity", desc: "Your quirks are your genius. Do not sand down the edges that make you unique." },
    theme2: { title: "Collective Evolution", desc: "How does your work heal the whole? Innovation without empathy is empty." },
    theme3: { title: "Detached Clarity", desc: "Rise above the emotional static. See the chessboard from orbit." },
    mantra: '"They laughed at the lightning because they had only ever known the candle."',
    images: [
      "https://images.unsplash.com/photo-1550684848-fac1c5b4e853?w=400&q=80",
      "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=400&q=80",
      "https://images.unsplash.com/photo-1516962215378-7fa2e137ae93?w=400&q=80",
      "https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?w=400&q=80",
      "https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?w=400&q=80"
    ]
  },
  pisces: {
    sign: "pisces",
    suffix: "season",
    start: "February 19",
    end: "March 20",
    tag: "LOST IN DREAMS, GUIDED BY INTUITION",
    head2: "The Oceanic Return",
    theme1: { title: "Mystic Surrender", desc: "Stop fighting the current. When you let go, the tide carries you home." },
    theme2: { title: "Creative Channeling", desc: "You are an antenna for the unseen. Turn your tears into poetry and melody." },
    theme3: { title: "Spiritual Immunity", desc: "Protect your etheric field. Cleansing water, silence, and sweet dreams." },
    mantra: '"The ocean does not explain itself to the shore; it simply embraces everything it touches."',
    images: [
      "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=400&q=80",
      "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=400&q=80",
      "https://images.unsplash.com/photo-1513519245088-0e12902e5a38?w=400&q=80",
      "https://images.unsplash.com/photo-1516962215378-7fa2e137ae93?w=400&q=80",
      "https://images.unsplash.com/photo-1577083552431-6e5fd01aa342?w=400&q=80"
    ]
  }
};

export default function CarouselStudio() {
  const [currentSign, setCurrentSign] = useState<string>("aries");
  const [slideNum, setSlideNum] = useState<number>(1);
  const [isExporting, setIsExporting] = useState<boolean>(false);

  // Form states
  const [brand, setBrand] = useState("THE ASTRAEL DESIGN STUDIO");
  const [signWord, setSignWord] = useState("aries");
  const [suffixWord, setSuffixWord] = useState("season");
  const [dateStart, setDateStart] = useState("March 20");
  const [dateEnd, setDateEnd] = useState("April 19");
  const [tagText, setTagText] = useState("I WILL CONFIDENTLY GO IN THE DIRECTION OF MY DREAMS");

  const [slide2Head, setSlide2Head] = useState("The Sacred Ignition");
  const [theme1, setTheme1] = useState({ title: "Radical Self-Belief", desc: "No more waiting for permission. Step into the driver's seat." });
  const [theme2, setTheme2] = useState({ title: "Instinct Over Overthinking", desc: "Move before doubt sets in. Your initial intuition holds the compass." });
  const [theme3, setTheme3] = useState({ title: "Releasing Stagnant Ties", desc: "Burn away clutter. Make space for the new vitality arriving." });

  const [mantraText, setMantraText] = useState('"Do not tame the fire within you just because others have only learned to live in the cold. Burn with grace, lead with love."');

  const canvasRef = useRef<HTMLDivElement>(null);

  const selectSign = (signKey: string) => {
    setCurrentSign(signKey);
    const data = ZODIAC_DATA[signKey];
    if (!data) return;

    setSignWord(data.sign);
    setSuffixWord(data.suffix);
    setDateStart(data.start);
    setDateEnd(data.end);
    setTagText(data.tag);

    setSlide2Head(data.head2);
    setTheme1(data.theme1);
    setTheme2(data.theme2);
    setTheme3(data.theme3);
    setMantraText(data.mantra);

    toast.success(`Loaded ${data.sign.toUpperCase()} preset`);
  };

  const exportCurrentSlide = async () => {
    if (!canvasRef.current) return;
    setIsExporting(true);
    try {
      const canvas = await html2canvas(canvasRef.current, {
        scale: 2,
        useCORS: true,
        backgroundColor: "#f2efe9"
      });
      const link = document.createElement("a");
      link.download = `${signWord}-season-slide-${slideNum}.png`;
      link.href = canvas.toDataURL("image/png");
      link.click();
      toast.success(`Exported ${signWord.toUpperCase()} Slide ${slideNum} at 1080x1350!`);
    } catch (err) {
      console.error(err);
      toast.error("Export failed. Please try again.");
    } finally {
      setIsExporting(false);
    }
  };

  const currentData = ZODIAC_DATA[currentSign] || ZODIAC_DATA.aries;

  return (
    <div className="min-h-screen bg-[#111113] text-[#ededef] flex flex-col">
      <Navbar />

      <div className="flex-1 flex overflow-hidden pt-16">
        {/* Left Sidebar Controls */}
        <aside className="w-[420px] bg-[#18181b] border-r border-[#27272a] flex flex-col h-[calc(100vh-64px)] z-20">
          <div className="p-5 border-b border-[#27272a] flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#c49a8a]" />
              <h1 className="font-serif text-lg tracking-wide">Editorial Studio</h1>
            </div>
            <span className="text-[10px] tracking-widest font-mono uppercase bg-[#27272a] text-[#a1a1aa] px-2 py-0.5 rounded">
              4:5 CAROUSEL
            </span>
          </div>

          <div className="flex-1 overflow-y-auto p-5 space-y-6">
            {/* Zodiac Selector */}
            <div>
              <label className="text-[11px] font-mono tracking-widest uppercase text-[#a1a1aa] block mb-2.5">
                Select Zodiac Sign
              </label>
              <div className="grid grid-cols-4 gap-1.5">
                {Object.keys(ZODIAC_DATA).map((s) => (
                  <button
                    key={s}
                    onClick={() => selectSign(s)}
                    className={`py-1.5 text-xs rounded transition-all capitalize font-medium ${
                      currentSign === s
                        ? "bg-white text-black font-semibold shadow"
                        : "bg-[#222226] text-[#a1a1aa] hover:bg-[#2e2e33] hover:text-white"
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            {/* Slide Selector */}
            <div>
              <label className="text-[11px] font-mono tracking-widest uppercase text-[#a1a1aa] block mb-2.5">
                Carousel Slide View
              </label>
              <div className="grid grid-cols-3 gap-1.5">
                <button
                  onClick={() => setSlideNum(1)}
                  className={`py-2 text-xs rounded border transition-all ${
                    slideNum === 1
                      ? "bg-[#2b2b30] border-[#52525b] text-white font-medium"
                      : "bg-[#202024] border-[#27272a] text-[#888] hover:text-white"
                  }`}
                >
                  01 · Moodboard
                </button>
                <button
                  onClick={() => setSlideNum(2)}
                  className={`py-2 text-xs rounded border transition-all ${
                    slideNum === 2
                      ? "bg-[#2b2b30] border-[#52525b] text-white font-medium"
                      : "bg-[#202024] border-[#27272a] text-[#888] hover:text-white"
                  }`}
                >
                  02 · Energy
                </button>
                <button
                  onClick={() => setSlideNum(3)}
                  className={`py-2 text-xs rounded border transition-all ${
                    slideNum === 3
                      ? "bg-[#2b2b30] border-[#52525b] text-white font-medium"
                      : "bg-[#202024] border-[#27272a] text-[#888] hover:text-white"
                  }`}
                >
                  03 · Mantra
                </button>
              </div>
            </div>

            {/* Inputs based on current slide */}
            {slideNum === 1 && (
              <div className="space-y-4 pt-2 border-t border-[#27272a]">
                <div>
                  <label className="text-xs text-[#a1a1aa] block mb-1">Studio / Brand Header</label>
                  <input
                    type="text"
                    value={brand}
                    onChange={(e) => setBrand(e.target.value)}
                    className="w-full bg-[#121214] border border-[#2e2e33] rounded px-3 py-2 text-xs text-white focus:outline-none focus:border-[#666]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs text-[#a1a1aa] block mb-1">Sign (Sans-serif)</label>
                    <input
                      type="text"
                      value={signWord}
                      onChange={(e) => setSignWord(e.target.value)}
                      className="w-full bg-[#121214] border border-[#2e2e33] rounded px-3 py-2 text-xs text-white focus:outline-none focus:border-[#666]"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-[#a1a1aa] block mb-1">Suffix (Editorial Serif)</label>
                    <input
                      type="text"
                      value={suffixWord}
                      onChange={(e) => setSuffixWord(e.target.value)}
                      className="w-full bg-[#121214] border border-[#2e2e33] rounded px-3 py-2 text-xs text-white focus:outline-none focus:border-[#666]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs text-[#a1a1aa] block mb-1">Start Date</label>
                    <input
                      type="text"
                      value={dateStart}
                      onChange={(e) => setDateStart(e.target.value)}
                      className="w-full bg-[#121214] border border-[#2e2e33] rounded px-3 py-2 text-xs text-white focus:outline-none focus:border-[#666]"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-[#a1a1aa] block mb-1">End Date</label>
                    <input
                      type="text"
                      value={dateEnd}
                      onChange={(e) => setDateEnd(e.target.value)}
                      className="w-full bg-[#121214] border border-[#2e2e33] rounded px-3 py-2 text-xs text-white focus:outline-none focus:border-[#666]"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs text-[#a1a1aa] block mb-1">Woven Tag Quote</label>
                  <textarea
                    rows={2}
                    value={tagText}
                    onChange={(e) => setTagText(e.target.value)}
                    className="w-full bg-[#121214] border border-[#2e2e33] rounded px-3 py-2 text-xs text-white focus:outline-none focus:border-[#666]"
                  />
                </div>
              </div>
            )}

            {slideNum === 2 && (
              <div className="space-y-4 pt-2 border-t border-[#27272a]">
                <div>
                  <label className="text-xs text-[#a1a1aa] block mb-1">Headline</label>
                  <input
                    type="text"
                    value={slide2Head}
                    onChange={(e) => setSlide2Head(e.target.value)}
                    className="w-full bg-[#121214] border border-[#2e2e33] rounded px-3 py-2 text-xs text-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs text-[#a1a1aa] block mb-1">Theme 1</label>
                  <input
                    type="text"
                    value={theme1.title}
                    onChange={(e) => setTheme1({ ...theme1, title: e.target.value })}
                    className="w-full bg-[#121214] border border-[#2e2e33] rounded px-3 py-1.5 text-xs text-white mb-1.5 focus:outline-none"
                  />
                  <textarea
                    rows={2}
                    value={theme1.desc}
                    onChange={(e) => setTheme1({ ...theme1, desc: e.target.value })}
                    className="w-full bg-[#121214] border border-[#2e2e33] rounded px-3 py-1.5 text-xs text-white focus:outline-none"
                  />
                </div>
              </div>
            )}

            {slideNum === 3 && (
              <div className="space-y-4 pt-2 border-t border-[#27272a]">
                <div>
                  <label className="text-xs text-[#a1a1aa] block mb-1">Mantra Quote</label>
                  <textarea
                    rows={4}
                    value={mantraText}
                    onChange={(e) => setMantraText(e.target.value)}
                    className="w-full bg-[#121214] border border-[#2e2e33] rounded px-3 py-2 text-xs text-white focus:outline-none"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Action Bar */}
          <div className="p-4 border-t border-[#27272a] bg-[#18181b]">
            <button
              onClick={exportCurrentSlide}
              disabled={isExporting}
              className="w-full bg-white hover:bg-neutral-200 text-black py-2.5 px-4 rounded font-medium text-xs flex items-center justify-center gap-2 transition-all shadow"
            >
              <Download className="w-4 h-4" />
              {isExporting ? "Rendering 1080x1350..." : "Export High-Res 4:5 PNG"}
            </button>
          </div>
        </aside>

        {/* Canvas Preview Area */}
        <main className="flex-1 bg-[#09090b] flex flex-col items-center justify-center p-8 overflow-auto relative">
          <div className="absolute top-4 flex items-center gap-3 bg-[#18181b]/80 backdrop-blur px-4 py-1.5 rounded-full border border-white/10 text-xs text-[#a1a1aa]">
            <span>Instagram Portrait (1080 × 1350)</span>
            <span className="opacity-30">•</span>
            <span>Live Scaled Preview</span>
          </div>

          {/* The Canvas Frame (Captured at 2x) */}
          <div
            ref={canvasRef}
            className="w-[500px] h-[625px] bg-[#f2efe9] relative overflow-hidden shadow-2xl flex flex-col select-none"
            style={{ fontFamily: "'Inter', sans-serif" }}
          >
            {/* Texture */}
            <div
              className="absolute inset-0 opacity-[0.04] pointer-events-none"
              style={{
                backgroundImage: "radial-gradient(#000 1px, transparent 1px)",
                backgroundSize: "4px 4px"
              }}
            />

            {/* SLIDE 1 VIEW */}
            {slideNum === 1 && (
              <div className="w-full h-full relative p-7 flex flex-col justify-between">
                {/* Header */}
                <div className="text-center tracking-[0.38em] text-[9.5px] uppercase font-medium text-[#333] z-10">
                  {brand}
                </div>

                {/* Moodboard Tiles */}
                <div className="absolute top-12 left-16 w-28 h-28 overflow-hidden shadow-md bg-[#e2dfd9]">
                  <img src={currentData.images[0]} alt="Botanical" className="w-full h-full object-cover" />
                </div>

                <div className="absolute top-32 left-1 w-28 h-28 overflow-hidden shadow-md bg-[#e2dfd9]">
                  <img src={currentData.images[1]} alt="Sensual" className="w-full h-full object-cover" />
                </div>

                <div className="absolute bottom-0 left-16 w-24 h-32 overflow-hidden shadow-md bg-[#e2dfd9]">
                  <img src={currentData.images[2]} alt="Texture" className="w-full h-full object-cover" />
                </div>

                {/* Fabric Woven Tag */}
                <div className="absolute top-24 right-20 w-28 h-28 bg-[#e8e0d5] shadow-sm p-2.5 flex items-center justify-center border-t-2 border-dashed border-[#baa898]">
                  <p className="font-bold text-[8.5px] tracking-wide text-center uppercase text-[#2b2520] leading-tight">
                    {tagText}
                  </p>
                </div>

                <div className="absolute top-48 right-1 w-24 h-20 overflow-hidden shadow-md bg-[#e2dfd9]">
                  <img src={currentData.images[3]} alt="Fashion" className="w-full h-full object-cover" />
                </div>

                <div className="absolute bottom-16 right-6 w-28 h-24 overflow-hidden shadow-md bg-[#e2dfd9]">
                  <img src={currentData.images[4]} alt="Classical" className="w-full h-full object-cover" />
                </div>

                {/* Center Title */}
                <div className="my-auto text-center z-10 flex flex-col items-center">
                  <span className="text-[54px] font-normal leading-[0.88] tracking-[-0.04em] text-[#181716] block lowercase">
                    {signWord}
                  </span>
                  <span
                    className="text-[66px] font-normal leading-[0.88] tracking-[-0.02em] text-[#181716] block lowercase font-serif"
                    style={{ fontFamily: "'Playfair Display', serif" }}
                  >
                    {suffixWord}
                  </span>

                  <div className="flex items-center justify-center gap-3 mt-5 w-64">
                    <span className="text-[10.5px] font-normal text-[#2b2a28] whitespace-nowrap">
                      {dateStart}
                    </span>
                    <div className="flex-1 h-[1px] bg-[#55524c] opacity-80" />
                    <span className="text-[10.5px] font-normal text-[#2b2a28] whitespace-nowrap">
                      {dateEnd}
                    </span>
                  </div>
                </div>

                {/* Swipe Cue */}
                <div className="absolute bottom-5 right-6 w-12 h-6 rounded-full bg-[#181716] flex items-center justify-center text-white shadow">
                  <ArrowRight className="w-3.5 h-3.5" />
                </div>
              </div>
            )}

            {/* SLIDE 2 VIEW */}
            {slideNum === 2 && (
              <div className="w-full h-full relative p-9 flex flex-col justify-between">
                <div>
                  <div className="text-center tracking-[0.38em] text-[9.5px] uppercase font-medium text-[#333] mb-6">
                    {brand}
                  </div>
                  <div className="text-[10px] tracking-[0.25em] uppercase text-[#777]">
                    THE ASTROLOGICAL CLIMATE
                  </div>
                  <h2
                    className="text-3xl text-[#181716] mt-2 mb-8 font-serif"
                    style={{ fontFamily: "'Playfair Display', serif" }}
                  >
                    {slide2Head}
                  </h2>

                  <div className="space-y-6">
                    <div className="flex gap-4 border-b border-black/5 pb-4">
                      <span className="font-mono text-xs text-[#888] pt-0.5">01</span>
                      <div>
                        <h4 className="text-xs font-semibold text-[#181716] mb-1">{theme1.title}</h4>
                        <p className="text-xs text-[#444] leading-relaxed">{theme1.desc}</p>
                      </div>
                    </div>
                    <div className="flex gap-4 border-b border-black/5 pb-4">
                      <span className="font-mono text-xs text-[#888] pt-0.5">02</span>
                      <div>
                        <h4 className="text-xs font-semibold text-[#181716] mb-1">{theme2.title}</h4>
                        <p className="text-xs text-[#444] leading-relaxed">{theme2.desc}</p>
                      </div>
                    </div>
                    <div className="flex gap-4 pb-2">
                      <span className="font-mono text-xs text-[#888] pt-0.5">03</span>
                      <div>
                        <h4 className="text-xs font-semibold text-[#181716] mb-1">{theme3.title}</h4>
                        <p className="text-xs text-[#444] leading-relaxed">{theme3.desc}</p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex justify-end">
                  <div className="w-12 h-6 rounded-full bg-[#181716] flex items-center justify-center text-white shadow">
                    <ArrowRight className="w-3.5 h-3.5" />
                  </div>
                </div>
              </div>
            )}

            {/* SLIDE 3 VIEW */}
            {slideNum === 3 && (
              <div className="w-full h-full relative p-9 flex flex-col justify-between">
                <div className="text-center tracking-[0.38em] text-[9.5px] uppercase font-medium text-[#333]">
                  {brand}
                </div>

                <div
                  className="my-auto text-2xl italic text-[#181716] leading-relaxed font-serif px-2"
                  style={{ fontFamily: "'Playfair Display', serif" }}
                >
                  {mantraText}
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-[10px] tracking-[0.2em] uppercase text-[#666]">
                    THE ASTRAEL · SACRED REMINDER
                  </span>
                  <div className="w-12 h-6 rounded-full bg-[#181716] flex items-center justify-center text-white shadow">
                    <ArrowRight className="w-3.5 h-3.5" />
                  </div>
                </div>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
