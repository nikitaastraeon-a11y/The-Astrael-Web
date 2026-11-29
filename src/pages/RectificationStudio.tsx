import React, { useState, useEffect, useMemo, useCallback } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  ArrowLeft,
  Sparkles,
  Sliders,
  Settings,
  RefreshCw,
  MapPin,
  Calendar,
  Clock,
  Compass,
  CheckCircle2,
  Download,
  Share2,
  Info,
  ChevronRight,
  ShieldCheck,
  Sun,
  Moon,
  Users,
  Heart,
} from "lucide-react";
import Navbar from "@/components/Navbar";
import RectificationWheel from "@/components/rectification/RectificationWheel";
import TimeScrubber from "@/components/rectification/TimeScrubber";
import CandidateCard from "@/components/rectification/CandidateCard";
import EventManager from "@/components/rectification/EventManager";
import {
  LifeEvent,
  RectificationSettings,
  CandidateResult,
  runRectification,
  buildNatalChart,
  parseTimeToSeconds,
  formatTimeStr,
  formatDegree,
  SAMPLE_BELIZE_PRESET,
} from "@/lib/rectificationEngine";
import { CLIENTS_DATABASE, ClientRecord } from "@/data/clientsDatabase";

const GEO_API = "https://geocoding-api.open-meteo.com/v1/search";

export default function RectificationStudio() {
  // Theme state: "light" (Astraeon waitlist editorial default) vs "dark"
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const isLight = theme === "light";

  // Native profile state
  const [clientName, setClientName] = useState("Belize Case Study");
  const [year, setYear] = useState(SAMPLE_BELIZE_PRESET.birth.year);
  const [month, setMonth] = useState(SAMPLE_BELIZE_PRESET.birth.month);
  const [day, setDay] = useState(SAMPLE_BELIZE_PRESET.birth.day);
  const [originalTimeStr, setOriginalTimeStr] = useState(SAMPLE_BELIZE_PRESET.birth.timeStr);
  const [city, setCity] = useState(SAMPLE_BELIZE_PRESET.birth.city);
  const [lat, setLat] = useState(SAMPLE_BELIZE_PRESET.birth.lat);
  const [lng, setLng] = useState(SAMPLE_BELIZE_PRESET.birth.lng);
  const [tzOffset, setTzOffset] = useState(SAMPLE_BELIZE_PRESET.birth.tzOffset);

  // Active time currently displayed on the chart
  const [activeSeconds, setActiveSeconds] = useState(() => parseTimeToSeconds(SAMPLE_BELIZE_PRESET.birth.timeStr));

  // Events list
  const [events, setEvents] = useState<LifeEvent[]>(SAMPLE_BELIZE_PRESET.events);

  // Calculation parameters
  const [settings, setSettings] = useState<RectificationSettings>({
    intervalMinutes: 10,
    stepSeconds: 1,
    school: "mix",
    houseSystem: "equal",
    zodiac: "tropical",
  });

  // Calculation results
  const [isScanning, setIsScanning] = useState(false);
  const [recommended, setRecommended] = useState<CandidateResult | null>(null);
  const [intervals, setIntervals] = useState<CandidateResult[]>([]);
  const [lockedTime, setLockedTime] = useState<string | null>(null);

  // URL Query parameter for 3000x2250 listing video recording
  const [searchParams] = useSearchParams();
  const isListing = searchParams.get("listing") === "true";
  const [selectedPlanet, setSelectedPlanet] = useState<string | null>(null);

  // Dynamic luxury cursor state for automated recording
  const [cursorState, setCursorState] = useState<{
    x: number;
    y: number;
    visible: boolean;
    clicking: boolean;
    label?: string;
  }>({
    x: 2500,
    y: 1900,
    visible: false,
    clicking: false,
  });

  // Automated 15-second timeline controller for 3000x2250 listing capture & screen recording
  useEffect(() => {
    if (!isListing) return;

    const smoothstep = (min: number, max: number, value: number) => {
      const x = Math.max(0, Math.min(1, (value - min) / (max - min)));
      return x * x * (3 - 2 * x);
    };
    const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

    let animId: number | null = null;

    const stepProgress = (tSec: number) => {
      const venusEl = document.querySelector('[data-planet="Venus"]');
      const closeHudEl = document.querySelector('[data-testid="close-hud-btn"]');
      const sliderEl = document.querySelector('input[type="range"]');
      const applyBtnEl = document.querySelector('[data-testid="apply-recommended-btn"]');
      const lockBtnEl = document.querySelector('[data-testid="lock-time-btn"]');

      const getCenter = (el: Element | null, fallback: { x: number; y: number }) => {
        if (!el) return fallback;
        const r = el.getBoundingClientRect();
        return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
      };

      const venusPt = getCenter(venusEl, { x: 890, y: 920 });
      const sliderPt = getCenter(sliderEl, { x: 800, y: 1540 });
      const applyPt = getCenter(applyBtnEl, { x: 2360, y: 720 });
      const lockPt = getCenter(lockBtnEl, { x: 2380, y: 1780 });

      // Stage 1: 0.0s to 1.8s -> Overview & glide cursor to Venus on wheel
      if (tSec < 1.8) {
        const t = smoothstep(0.2, 1.8, tSec);
        setCursorState({
          x: lerp(2300, venusPt.x, t),
          y: lerp(1600, venusPt.y, t),
          visible: true,
          clicking: false,
          label: "Astraeon Precision Lab",
        });
        setSelectedPlanet(null);
        setActiveSeconds(43500); // 12:05:00
        setLockedTime(null);
      }
      // Stage 2: 1.8s to 2.4s -> Click Venus
      else if (tSec < 2.4) {
        const isClicking = tSec >= 2.0 && tSec <= 2.25;
        setCursorState({
          x: venusPt.x,
          y: venusPt.y,
          visible: true,
          clicking: isClicking,
          label: "Inspect Planet & Aspects",
        });
        if (tSec >= 2.1) {
          setSelectedPlanet("Venus");
        }
        setActiveSeconds(43500);
      }
      // Stage 3: 2.4s to 4.6s -> Hover over HUD & Aspect rays
      else if (tSec < 4.6) {
        const tHover = smoothstep(2.4, 4.0, tSec);
        setCursorState({
          x: venusPt.x + Math.sin(tHover * Math.PI) * 40,
          y: venusPt.y + 110 + tHover * 20,
          visible: true,
          clicking: false,
          label: "Active Aspects: Trine Jupiter (1.1°)",
        });
        setSelectedPlanet("Venus");
        setActiveSeconds(43500);
      }
      // Stage 4: 4.6s to 5.4s -> Close HUD, glide to Time Scrubber
      else if (tSec < 5.4) {
        const closeHudPt = getCenter(closeHudEl, { x: venusPt.x + 180, y: venusPt.y + 80 });
        const t = smoothstep(4.6, 5.2, tSec);
        const isClicking = tSec >= 5.0 && tSec <= 5.15;
        setCursorState({
          x: lerp(venusPt.x + 40, closeHudPt.x, t),
          y: lerp(venusPt.y + 130, closeHudPt.y, t),
          visible: true,
          clicking: isClicking,
          label: "Wheel Calibrated",
        });
        if (tSec >= 5.1) {
          setSelectedPlanet(null);
        }
      }
      // Stage 5: 5.4s to 6.2s -> Move to Slider handle
      else if (tSec < 6.2) {
        const t = smoothstep(5.4, 6.2, tSec);
        setCursorState({
          x: lerp(venusPt.x + 180, sliderPt.x, t),
          y: lerp(venusPt.y + 80, sliderPt.y, t),
          visible: true,
          clicking: false,
          label: "Sub-Second Time Scrubber",
        });
        setSelectedPlanet(null);
        setActiveSeconds(43500);
      }
      // Stage 6: 6.2s to 9.2s -> Drag slider! Rotate wheel dynamically!
      else if (tSec < 9.2) {
        setSelectedPlanet(null);
        if (tSec < 7.6) {
          // Drag rightwards (from 12:05:00 to 12:12:45)
          const tDrag = smoothstep(6.2, 7.6, tSec);
          const curSec = Math.round(lerp(43500, 43965, tDrag));
          setActiveSeconds(curSec);
          setCursorState({
            x: sliderPt.x - 80 + tDrag * 220,
            y: sliderPt.y,
            visible: true,
            clicking: true,
            label: `Live Scrub: ${formatTimeStr(curSec)}`,
          });
        } else {
          // Drag leftwards (from 12:12:45 to 12:01:30)
          const tDrag2 = smoothstep(7.6, 9.0, tSec);
          const curSec = Math.round(lerp(43965, 43290, tDrag2));
          setActiveSeconds(curSec);
          setCursorState({
            x: sliderPt.x + 140 - tDrag2 * 260,
            y: sliderPt.y,
            visible: true,
            clicking: tSec < 9.0,
            label: `Dynamic Rotation: ${formatTimeStr(curSec)}`,
          });
        }
      }
      // Stage 7: 9.2s to 11.5s -> Move to Candidate Card "+ To the chart" & Click!
      else if (tSec < 11.5) {
        const t = smoothstep(9.2, 10.8, tSec);
        const isClicking = tSec >= 10.95 && tSec <= 11.2;
        setCursorState({
          x: lerp(sliderPt.x - 120, applyPt.x, t),
          y: lerp(sliderPt.y, applyPt.y, t),
          visible: true,
          clicking: isClicking,
          label: tSec >= 11.0 ? "✦ Applied Calibrated Second!" : "+ To the chart",
        });
        if (tSec >= 11.0) {
          setActiveSeconds(43201); // 12:00:01
        }
      }
      // Stage 8: 11.5s to 13.8s -> Move to Lock Time & Click!
      else if (tSec < 13.8) {
        const t = smoothstep(11.5, 13.0, tSec);
        const isClicking = tSec >= 13.2 && tSec <= 13.45;
        setCursorState({
          x: lerp(applyPt.x, lockPt.x, t),
          y: lerp(applyPt.y, lockPt.y, t),
          visible: true,
          clicking: isClicking,
          label: tSec >= 13.3 ? "✦ Calibrated & Saved!" : "Lock Calibrated Time",
        });
        setActiveSeconds(43201);
        if (tSec >= 13.3) {
          setLockedTime("12:00:01");
        }
      }
      // Stage 9: 13.8s to 15.0s -> Calibrated Master Chart Celebration
      else {
        setCursorState({
          x: lockPt.x - 120,
          y: lockPt.y + 10,
          visible: true,
          clicking: false,
          label: "Calibrated 12:00:01 (Verified)",
        });
        setActiveSeconds(43201);
        setLockedTime("12:00:01");
      }
    };

    (window as any).__setListingProgress = stepProgress;

    // Real-time smooth 60fps screen recording loop
    (window as any).__startListingRecording = () => {
      const startTime = performance.now();
      const loop = (now: number) => {
        const elapsedSec = (now - startTime) / 1000;
        stepProgress(Math.min(15.0, elapsedSec));
        if (elapsedSec < 15.2) {
          animId = requestAnimationFrame(loop);
        }
      };
      animId = requestAnimationFrame(loop);
    };

    if (searchParams.get("autoplay") === "true") {
      const timer = setTimeout(() => {
        (window as any).__startListingRecording();
      }, 800);
      return () => {
        clearTimeout(timer);
        if (animId) cancelAnimationFrame(animId);
      };
    }

    return () => {
      if (animId) cancelAnimationFrame(animId);
    };
  }, [isListing, searchParams]);

  // Geocoding city search
  const [cityQuery, setCityQuery] = useState("");
  const [citySuggestions, setCitySuggestions] = useState<any[]>([]);
  const [showCityPicker, setShowCityPicker] = useState(false);

  // Run calculation
  const calculateRectification = useCallback(() => {
    setIsScanning(true);
    setTimeout(() => {
      try {
        const result = runRectification(
          year,
          month,
          day,
          originalTimeStr,
          lat,
          lng,
          tzOffset,
          events,
          settings
        );
        setRecommended(result.recommended);
        setIntervals(result.intervals);
      } catch (err) {
        console.error("Rectification error:", err);
      } finally {
        setIsScanning(false);
      }
    }, 150);
  }, [year, month, day, originalTimeStr, lat, lng, tzOffset, events, settings]);

  // Initial calculation on mount
  useEffect(() => {
    calculateRectification();
  }, [calculateRectification]);

  // Active live chart data computed from current activeSeconds
  const activeChart = useMemo(() => {
    return buildNatalChart(
      year,
      month,
      day,
      activeSeconds,
      lat,
      lng,
      tzOffset,
      settings.houseSystem
    );
  }, [year, month, day, activeSeconds, lat, lng, tzOffset, settings.houseSystem]);

  // City search handler
  const handleCitySearch = async (q: string) => {
    setCityQuery(q);
    if (q.trim().length < 2) {
      setCitySuggestions([]);
      return;
    }
    try {
      const res = await fetch(`${GEO_API}?name=${encodeURIComponent(q)}&count=5&language=en&format=json`);
      const data = await res.json();
      setCitySuggestions(data.results || []);
    } catch {
      setCitySuggestions([]);
    }
  };

  const handleSelectCity = (res: any) => {
    setCity(`${res.name}, ${res.country || ""}`);
    setLat(res.latitude);
    setLng(res.longitude);
    setShowCityPicker(false);
  };

  // Reset to original time
  const handleResetToOriginal = () => {
    setActiveSeconds(parseTimeToSeconds(originalTimeStr));
  };

  // Apply candidate time to live chart
  const handleApplyCandidate = (candidate: CandidateResult) => {
    setActiveSeconds(candidate.resultSeconds);
  };

  // Lock rectified time into local session storage
  const handleLockTime = (timeStr: string) => {
    setLockedTime(timeStr);
    localStorage.setItem(
      "astraeon_rectified_birth",
      JSON.stringify({
        clientName,
        year,
        month,
        day,
        timeStr,
        city,
        lat,
        lng,
        rectifiedAt: new Date().toISOString(),
      })
    );
  };

  // Quick client switcher from master database
  const handleSelectClient = (client: ClientRecord) => {
    if (!client.dob) return;
    setClientName(client.name);
    // Parse DOB e.g. "1979-07-13" or "2000-10-26"
    const dobParts = client.dob.split("-").map(Number);
    if (dobParts.length === 3) {
      setYear(dobParts[0]);
      setMonth(dobParts[1]);
      setDay(dobParts[2]);
    }
    if (client.tob) {
      const tobClean = client.tob.slice(0, 5) + ":00";
      setOriginalTimeStr(tobClean);
      setActiveSeconds(parseTimeToSeconds(tobClean));
    }
    if (client.pob) {
      setCity(client.pob);
    }
  };

  if (isListing) {
    return (
      <div
        className={`w-[3000px] h-[2250px] overflow-hidden relative select-none font-sans flex flex-col justify-start ${
          isLight ? "bg-[#faf8f5] text-[#111111]" : "bg-[#07090e] text-slate-100"
        }`}
        style={{ width: "3000px", height: "2250px" }}
      >
        {/* Luxury Astraeon Top Navigation Bar for Video */}
        <header className="px-20 pt-8 pb-5 flex items-center justify-between border-b border-stone-200/80 bg-white/70 backdrop-blur-md">
          <div className="flex items-center gap-5">
            <div className="w-14 h-14 rounded-2xl bg-[#111111] flex items-center justify-center text-[#ffeda8] shadow-md shadow-amber-200/30">
              <Sparkles className="w-8 h-8 text-[#ffeda8]" />
            </div>
            <div>
              <div className="flex items-center gap-3">
                <span className="font-extrabold text-3xl tracking-wider text-[#111111]">ASTRAEON</span>
                <span className="text-xs px-3.5 py-1 rounded-full bg-[#fce7f3] text-[#da1884] font-extrabold tracking-wider uppercase border border-[#da1884]/20">
                  Precision Studio
                </span>
              </div>
              <div className="text-sm text-stone-500 font-mono tracking-wide mt-1">
                Algorithmic Birth Time Calibration Lab · Sub-Second Precision
              </div>
            </div>
          </div>

          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2.5 text-sm font-mono text-stone-600 bg-stone-100/90 px-5 py-2.5 rounded-2xl border border-stone-200">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
              <span className="font-bold">ENGINE ACTIVE:</span> SPb & Solar Arc Direction Algorithms
            </div>
            <div className="flex items-center gap-2.5 text-sm font-mono text-stone-700 bg-[#ffeda8]/80 px-5 py-2.5 rounded-2xl border border-[#ffeda8]">
              <span className="text-[#da1884]">✦</span> Master Database Synced (48 Verified Profiles)
            </div>
          </div>
        </header>

        {/* Main Content Area: Tight, balanced vertical flow without gaps */}
        <main className="px-20 py-6 flex-1 flex flex-col justify-start space-y-6">
          {/* Top Editorial Banner */}
          <div
            className={`rounded-3xl p-10 border ${
              isLight
                ? "bg-gradient-to-b from-[#fffdfa] via-white to-[#fbf9f4] border-[#111111]/10 shadow-xs"
                : "bg-[#0b0e17] border-slate-800"
            }`}
          >
            <div className="flex items-start justify-between gap-6">
              <div className="space-y-4 max-w-5xl">
                <div className="flex items-center gap-3">
                  <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider border bg-[#ffeda8] text-[#111111] border-[#ffeda8]">
                    <span className="text-[#da1884]">✦</span>
                    <span>Astraeon Precision Lab · By Nikita</span>
                  </div>
                  <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-bold border bg-[#fce7f3] text-[#da1884] border-[#da1884]/20">
                    <span>💅</span>
                    <span>Precision is Sexy · Sub-Second BTR</span>
                  </div>
                  <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-semibold border bg-stone-100 text-stone-700 border-stone-200">
                    <span>⏱</span>
                    <span>Solves Rounded Hospital Clocks</span>
                  </div>
                </div>

                <h1 className="text-4xl lg:text-[46px] font-black tracking-tight leading-tight text-[#111111]">
                  NEVER WONDER ABOUT YOUR BIRTH TIME AGAIN.{" "}
                  <span className="relative inline-block bg-[#fce7f3] text-[#da1884] px-4 py-1 rounded-md">
                    RECTIFIED TO THE EXACT SECOND.
                  </span>
                </h1>

                <p className="text-lg text-stone-600 leading-relaxed">
                  A 4-minute hospital clock difference alters an entire rising sign and misaligns predictive transits.
                  Astraeon reverses the clock from your verified life events (marriages, moves, promotions, surgeries)
                  using symbolic solar arc directions and house event formulas.
                </p>
              </div>

              {/* Calibration Case Preset Badge */}
              <div className="flex flex-col items-end gap-2 shrink-0">
                <div className="px-6 py-4 rounded-2xl bg-white border border-stone-200 shadow-xs text-right">
                  <div className="text-xs font-mono text-stone-500 uppercase tracking-wider">Calibration Study</div>
                  <div className="text-lg font-extrabold text-[#111111]">Belize 1994 Preset</div>
                </div>
                <div className="text-xs font-mono text-stone-400">
                  Lat 17.50° N · Lng 88.19° W
                </div>
              </div>
            </div>
          </div>

          {/* 2-Column Grid */}
          <div className="grid grid-cols-12 gap-10 items-start">
            {/* Left Column: Wheel + Scrubber (7 Cols) */}
            <div className="col-span-7 space-y-5">
              <div
                className={`rounded-3xl p-8 flex flex-col items-center justify-center relative border ${
                  isLight
                    ? "bg-[#faf8f4] border-[#e8e4dc] shadow-sm"
                    : "bg-[#0b0e17] border-slate-800 shadow-2xl"
                }`}
              >
                <RectificationWheel
                  chart={activeChart}
                  size={820}
                  theme={theme}
                  selectedPlanet={selectedPlanet}
                  onSelectPlanet={setSelectedPlanet}
                />

                {/* Diagnostics Bar */}
                <div className="w-full flex items-center justify-between text-sm font-mono mt-5 pt-4 border-t border-stone-200 text-stone-600">
                  <div className="flex items-center gap-8">
                    <div>
                      <span className="opacity-70">Ascendant:</span>{" "}
                      <span className="font-extrabold text-[#da1884] text-base">{formatDegree(activeChart.ascendant)}</span>
                    </div>
                    <div>
                      <span className="opacity-70">Midheaven (MC):</span>{" "}
                      <span className="font-extrabold text-[#b45309] text-base">{formatDegree(activeChart.mc)}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-5 opacity-75 font-sans">
                    <span className="capitalize">{settings.houseSystem} Houses</span>
                    <span>•</span>
                    <span className="capitalize">{settings.zodiac} Zodiac</span>
                    <span>•</span>
                    <span className="font-bold text-[#da1884]">Live Sub-Second Calibration</span>
                  </div>
                </div>
              </div>

              {/* Time Scrubber */}
              <TimeScrubber
                seconds={activeSeconds}
                dateStr={activeChart.dateStr}
                originalSeconds={parseTimeToSeconds(originalTimeStr)}
                onChangeSeconds={setActiveSeconds}
                onReset={handleResetToOriginal}
                theme={theme}
              />
            </div>

            {/* Right Column: Profile + Candidate Deck + Events + Lock (5 Cols) */}
            <div className="col-span-5 space-y-5">
              {/* Profile Header */}
              <div className="rounded-2xl p-6 border bg-white border-[#111111]/10 shadow-xs flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full flex items-center justify-center font-bold text-lg bg-[#ffeda8] text-[#111111]">
                    ☉
                  </div>
                  <div>
                    <div className="font-extrabold text-lg text-[#111111] flex items-center gap-3">
                      <span>{clientName}</span>
                      <span className="text-xs px-3 py-1 rounded-full bg-stone-100 text-stone-600 font-mono">
                        08.06.1994
                      </span>
                    </div>
                    <div className="text-xs text-stone-500 flex items-center gap-2 mt-1">
                      <MapPin className="w-4 h-4 text-stone-400" />
                      <span>{city}</span>
                      <span>•</span>
                      <span className="font-mono">Hospital Time: {originalTimeStr.slice(0, 5)}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3 text-xs font-mono">
                  <span className="px-3.5 py-1.5 rounded-xl bg-stone-100 text-stone-700 font-bold">
                    {events.length} Events Verified
                  </span>
                  <span className="px-3.5 py-1.5 rounded-xl bg-[#fce7f3] text-[#da1884] font-bold">
                    Interval ±10m
                  </span>
                </div>
              </div>

              {/* Candidate Cards */}
              <div className="space-y-4">
                {recommended && (
                  <>
                    <CandidateCard
                      candidate={recommended}
                      isRecommended
                      isActive={activeChart.timeStr === recommended.resultTime}
                      onApplyToChart={() => handleApplyCandidate(recommended)}
                      onResetTime={handleResetToOriginal}
                      theme={theme}
                    />
                    {intervals.slice(0, 2).map((cand) => (
                      <CandidateCard
                        key={cand.intervalName}
                        candidate={cand}
                        isActive={activeChart.timeStr === cand.resultTime}
                        onApplyToChart={() => handleApplyCandidate(cand)}
                        theme={theme}
                      />
                    ))}
                  </>
                )}
              </div>

              {/* Event Manager Footprints */}
              <div className="rounded-2xl p-6 border bg-white border-[#111111]/10 shadow-xs">
                <EventManager
                  events={events.slice(0, 4)}
                  onAddEvent={(ev) => setEvents([...events, ev])}
                  onRemoveEvent={(id) => setEvents(events.filter((e) => e.id !== id))}
                  theme={theme}
                />
              </div>

              {/* Lock Time Banner */}
              {recommended && (
                <div className="rounded-2xl p-6 flex items-center justify-between border bg-gradient-to-r from-[#fff9fb] via-white to-[#fff5f9] border-[#da1884]/30 shadow-sm">
                  <div>
                    <div className="text-base font-extrabold flex items-center gap-2">
                      <span className="text-[#da1884]">✦</span> Lock Calibrated Birth Time
                    </div>
                    <div className="text-xs text-stone-600 mt-1">
                      Synchronize <span className="font-mono font-bold text-[#da1884]">{recommended.resultTime}</span> across Astraeon Kundli, Transits & Master Database.
                    </div>
                  </div>

                  <button
                    type="button"
                    data-testid="lock-time-btn"
                    onClick={() => handleLockTime(recommended.resultTime)}
                    className={`px-6 py-3 rounded-xl font-bold text-xs transition flex items-center gap-2 shadow-xs ${
                      lockedTime === recommended.resultTime
                        ? "bg-emerald-600 text-white"
                        : "bg-[#111111] hover:bg-[#da1884] text-white"
                    }`}
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    {lockedTime === recommended.resultTime ? "Calibrated & Saved" : "Lock Time"}
                  </button>
                </div>
              )}
            </div>
          </div>
        </main>

        {/* Dynamic Luxury Video Cursor for Etsy Listing */}
        {cursorState.visible && (
          <div
            className="pointer-events-none fixed z-[9999]"
            style={{
              left: `${cursorState.x}px`,
              top: `${cursorState.y}px`,
              transform: "translate(-6px, -6px)",
              transition: "none",
            }}
          >
            <div className="relative">
              <svg
                width="42"
                height="42"
                viewBox="0 0 24 24"
                className="drop-shadow-[0_4px_16px_rgba(0,0,0,0.35)]"
              >
                <path
                  d="M3 2l6.5 18 3.5-7 7-3.5L3 2z"
                  fill={cursorState.clicking ? "#c21374" : "#da1884"}
                  stroke="#ffffff"
                  strokeWidth="2"
                  strokeLinejoin="round"
                />
              </svg>

              {cursorState.clicking && (
                <span className="absolute -top-3 -left-3 w-16 h-16 rounded-full border-4 border-[#da1884] opacity-80 animate-ping" />
              )}

              {cursorState.label && (
                <div
                  className={`absolute top-1 ${
                    cursorState.x > 2100 ? "right-12" : "left-10"
                  } bg-[#111111]/95 text-white text-sm font-extrabold px-3.5 py-1.5 rounded-full whitespace-nowrap shadow-xl border border-white/20 backdrop-blur-md flex items-center gap-1.5`}
                >
                  <span className="text-[#da1884]">✦</span>
                  <span>{cursorState.label}</span>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div
      className={`min-h-screen transition-colors duration-300 font-sans ${
        isLight
          ? "bg-[#faf9f6] text-[#111111] antialiased selection:bg-[#fce7f3] selection:text-[#da1884]"
          : "bg-[#07090e] text-slate-100"
      }`}
    >
      <Navbar />

      {/* Main Studio Viewport */}
      <main className="max-w-[1680px] w-full mx-auto p-4 sm:p-6 lg:p-8 pt-24 space-y-6">
        {/* Top Editorial Banner with Astraeon Personality */}
        <div
          className={`rounded-2xl p-6 sm:p-8 border transition-all ${
            isLight
              ? "bg-gradient-to-b from-[#fffdfa] via-white to-[#fbf9f4] border-[#111111]/10 shadow-xs"
              : "bg-[#0b0e17] border-slate-800"
          }`}
        >
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="max-w-3xl space-y-3">
              {/* Top Eyebrow Badges */}
              <div className="flex flex-wrap items-center gap-2">
                <div
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider border ${
                    isLight
                      ? "bg-[#ffeda8] text-[#111111] border-[#ffeda8]"
                      : "bg-sky-500/10 text-sky-400 border-sky-500/20"
                  }`}
                >
                  <span className="text-[#da1884]">✦</span>
                  <span>Astraeon Precision Lab · By Nikita</span>
                </div>

                <div
                  className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold border ${
                    isLight
                      ? "bg-[#fce7f3] text-[#da1884] border-[#da1884]/20"
                      : "bg-rose-500/10 text-rose-300 border-rose-500/20"
                  }`}
                >
                  <span>💅</span>
                  <span>Precision is Sexy · Sub-Second BTR</span>
                </div>

                <div
                  className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold border ${
                    isLight
                      ? "bg-stone-100 text-stone-700 border-stone-200"
                      : "bg-slate-800 text-slate-300 border-slate-700"
                  }`}
                >
                  <span>⏱</span>
                  <span>Solves Rounded Hospital Clocks</span>
                </div>
              </div>

              {/* Main Headline with Pink Highlighter */}
              <h1 className="text-2xl sm:text-4xl lg:text-[40px] font-extrabold tracking-tight leading-tight">
                NEVER WONDER ABOUT YOUR BIRTH TIME AGAIN.{" "}
                <span className="relative inline-block bg-[#fce7f3] text-[#da1884] px-2.5 py-0.5 rounded-sm">
                  RECTIFIED TO THE EXACT SECOND.
                </span>
              </h1>

              <p className={`text-sm sm:text-base max-w-2xl leading-relaxed ${isLight ? "text-stone-600" : "text-slate-400"}`}>
                A 4-minute hospital clock difference alters an entire rising sign and misaligns predictive transits.
                Astraeon reverses the clock from your verified life events (marriages, moves, promotions, surgeries)
                using symbolic solar arc directions and house event formulas.
              </p>
            </div>

            {/* Quick Actions & Client Switcher */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              {/* Theme Toggle (Light Editorial vs Obsidian Dark) */}
              <button
                type="button"
                onClick={() => setTheme(isLight ? "dark" : "light")}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold border transition ${
                  isLight
                    ? "bg-white hover:bg-stone-100 text-[#111111] border-stone-200 shadow-2xs"
                    : "bg-slate-900 hover:bg-slate-800 text-slate-200 border-slate-700"
                }`}
                title="Toggle Studio Theme"
              >
                {isLight ? <Moon className="w-4 h-4 text-purple-600" /> : <Sun className="w-4 h-4 text-amber-400" />}
                <span>{isLight ? "Dark Mode" : "Light Editorial"}</span>
              </button>

              {/* Client Selector Dropdown */}
              <div className="relative">
                <select
                  onChange={(e) => {
                    const c = CLIENTS_DATABASE.find((item) => item.id === e.target.value);
                    if (c) handleSelectClient(c);
                  }}
                  className={`text-xs font-bold rounded-xl px-3.5 py-2 border transition appearance-none pr-8 cursor-pointer shadow-2xs focus:outline-none ${
                    isLight
                      ? "bg-white border-stone-300 text-[#111111] hover:border-[#da1884]"
                      : "bg-slate-900 border-slate-700 text-slate-200"
                  }`}
                  defaultValue=""
                >
                  <option value="" disabled>
                    ✦ Load from Client Database...
                  </option>
                  {CLIENTS_DATABASE.filter((c) => c.dob).slice(0, 20).map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({c.dob})
                    </option>
                  ))}
                </select>
                <ChevronRight className="w-3.5 h-3.5 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none text-stone-400 rotate-90" />
              </div>

              {/* Reset to Belize Demo */}
              <button
                type="button"
                onClick={() => {
                  setClientName(SAMPLE_BELIZE_PRESET.name);
                  setYear(SAMPLE_BELIZE_PRESET.birth.year);
                  setMonth(SAMPLE_BELIZE_PRESET.birth.month);
                  setDay(SAMPLE_BELIZE_PRESET.birth.day);
                  setOriginalTimeStr(SAMPLE_BELIZE_PRESET.birth.timeStr);
                  setCity(SAMPLE_BELIZE_PRESET.birth.city);
                  setLat(SAMPLE_BELIZE_PRESET.birth.lat);
                  setLng(SAMPLE_BELIZE_PRESET.birth.lng);
                  setTzOffset(SAMPLE_BELIZE_PRESET.birth.tzOffset);
                  setEvents(SAMPLE_BELIZE_PRESET.events);
                  setActiveSeconds(parseTimeToSeconds(SAMPLE_BELIZE_PRESET.birth.timeStr));
                }}
                className={`text-xs font-bold px-3.5 py-2 rounded-xl border transition shadow-2xs ${
                  isLight
                    ? "bg-[#ffeda8] hover:bg-[#ffe58f] text-[#111111] border-[#ffeda8]"
                    : "bg-slate-900 hover:bg-slate-800 text-slate-300 border-slate-800"
                }`}
              >
                Belize 1994 Preset
              </button>
            </div>
          </div>
        </div>

        {/* 2-Column Studio Grid */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          {/* Left Column: Astrological Wheel + Time Scrubber (7 Cols) */}
          <div className="xl:col-span-7 space-y-4">
            {/* Chart Wheel Container */}
            <div
              className={`rounded-3xl p-6 sm:p-8 flex flex-col items-center justify-center relative transition-all border ${
                isLight
                  ? "bg-[#faf8f4] border-[#e8e4dc] shadow-sm"
                  : "bg-[#0b0e17] border-slate-800/80 shadow-2xl"
              } min-h-[590px]`}
            >
              {/* Subtle background glow */}
              <div
                className={`absolute inset-0 pointer-events-none rounded-3xl ${
                  isLight
                    ? "bg-[radial-gradient(circle_at_center,rgba(218,24,132,0.03)_0%,transparent_70%)]"
                    : "bg-[radial-gradient(circle_at_center,rgba(56,189,248,0.06)_0%,transparent_70%)]"
                }`}
              />

              <RectificationWheel
                chart={activeChart}
                size={510}
                theme={theme}
                selectedPlanet={selectedPlanet}
                onSelectPlanet={setSelectedPlanet}
              />

              {/* Chart Corner Diagnostics */}
              <div
                className={`w-full flex flex-wrap items-center justify-between text-xs font-mono mt-4 pt-3 border-t ${
                  isLight ? "border-stone-200 text-stone-600" : "border-slate-800/60 text-slate-400"
                }`}
              >
                <div className="flex items-center gap-4">
                  <div>
                    <span className="opacity-70">Asc:</span>{" "}
                    <span className={`font-bold ${isLight ? "text-[#da1884]" : "text-sky-300"}`}>
                      {formatDegree(activeChart.ascendant)}
                    </span>
                  </div>
                  <div>
                    <span className="opacity-70">MC:</span>{" "}
                    <span className={`font-bold ${isLight ? "text-[#b45309]" : "text-amber-300"}`}>
                      {formatDegree(activeChart.mc)}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-3 opacity-75">
                  <span className="capitalize">{settings.houseSystem} Houses</span>
                  <span>•</span>
                  <span className="capitalize">{settings.zodiac} Zodiac</span>
                </div>
              </div>
            </div>

            {/* Interactive 24-Hour Time Scrubber */}
            <TimeScrubber
              seconds={activeSeconds}
              dateStr={activeChart.dateStr}
              originalSeconds={parseTimeToSeconds(originalTimeStr)}
              onChangeSeconds={setActiveSeconds}
              onReset={handleResetToOriginal}
              theme={theme}
            />
          </div>

          {/* Right Column: Rectification Deck & Results (5 Cols) */}
          <div className="xl:col-span-5 space-y-4">
            {/* Native Info Header Badge */}
            <div
              className={`rounded-2xl p-5 border transition-all ${
                isLight ? "bg-white border-[#111111]/10 shadow-xs" : "bg-[#0b0e17] border-slate-800"
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div
                    className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-sm ${
                      isLight ? "bg-[#ffeda8] text-[#111111]" : "bg-amber-500/20 text-amber-400"
                    }`}
                  >
                    ☉
                  </div>
                  <div className="min-w-0">
                    <div className="font-extrabold text-sm sm:text-base text-[#111111] dark:text-slate-100 truncate flex items-center gap-2">
                      <span>{clientName}</span>
                      <span className="text-xs px-2 py-0.5 rounded-full bg-stone-100 dark:bg-slate-800 text-stone-600 dark:text-slate-400 font-mono">
                        {day < 10 ? `0${day}` : day}.{month < 10 ? `0${month}` : month}.{year}
                      </span>
                    </div>
                    <div className="text-xs text-stone-500 dark:text-slate-400 truncate flex items-center gap-1 mt-0.5">
                      <MapPin className="w-3.5 h-3.5 text-stone-400" />
                      <span>{city}</span>
                      <span>•</span>
                      <span className="font-mono">{originalTimeStr.slice(0, 5)}</span>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setShowCityPicker(!showCityPicker)}
                  className={`text-xs font-bold px-3 py-1.5 rounded-lg border transition ${
                    isLight
                      ? "bg-stone-100 hover:bg-stone-200 text-[#111111] border-stone-200"
                      : "bg-slate-800 hover:bg-slate-700 text-slate-300 border-slate-700"
                  }`}
                >
                  Edit Birth Info
                </button>
              </div>

              {/* Edit Birth Info Drawer */}
              {showCityPicker && (
                <div
                  className={`mt-4 p-4 rounded-xl space-y-3 pt-3 animate-in fade-in text-xs border ${
                    isLight ? "bg-[#faf9f6] border-stone-200" : "bg-slate-900 border-slate-800"
                  }`}
                >
                  <div className="grid grid-cols-3 gap-2">
                    <div>
                      <label className="text-[10px] font-mono text-stone-500 block mb-1">Date</label>
                      <input
                        type="date"
                        value={`${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`}
                        onChange={(e) => {
                          const parts = e.target.value.split("-").map(Number);
                          if (parts.length === 3) {
                            setYear(parts[0]);
                            setMonth(parts[1]);
                            setDay(parts[2]);
                          }
                        }}
                        className={`w-full rounded-lg p-2 border ${
                          isLight
                            ? "bg-white border-stone-300 text-[#111111]"
                            : "bg-slate-950 border-slate-800 text-slate-200"
                        }`}
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-mono text-stone-500 block mb-1">Approx Time</label>
                      <input
                        type="time"
                        step="1"
                        value={originalTimeStr}
                        onChange={(e) => {
                          setOriginalTimeStr(e.target.value);
                          setActiveSeconds(parseTimeToSeconds(e.target.value));
                        }}
                        className={`w-full rounded-lg p-2 border ${
                          isLight
                            ? "bg-white border-stone-300 text-[#111111]"
                            : "bg-slate-950 border-slate-800 text-slate-200"
                        }`}
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-mono text-stone-500 block mb-1">City Search</label>
                      <input
                        type="text"
                        placeholder="Search birthplace..."
                        value={cityQuery}
                        onChange={(e) => handleCitySearch(e.target.value)}
                        className={`w-full rounded-lg p-2 border ${
                          isLight
                            ? "bg-white border-stone-300 text-[#111111]"
                            : "bg-slate-950 border-slate-800 text-slate-200"
                        }`}
                      />
                    </div>
                  </div>

                  {citySuggestions.length > 0 && (
                    <div
                      className={`rounded-lg p-1 space-y-1 max-h-36 overflow-y-auto border ${
                        isLight ? "bg-white border-stone-200" : "bg-slate-950 border-slate-800"
                      }`}
                    >
                      {citySuggestions.map((s, idx) => (
                        <div
                          key={idx}
                          onClick={() => handleSelectCity(s)}
                          className={`p-1.5 rounded cursor-pointer ${
                            isLight ? "hover:bg-stone-100 text-[#111111]" : "hover:bg-slate-800 text-slate-300"
                          }`}
                        >
                          {s.name}, {s.admin1}, {s.country}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Settings Toolbar: Events, Interval, Step, School */}
              <div
                className={`flex flex-wrap items-center justify-between text-xs font-mono pt-3 border-t mt-3 gap-2 ${
                  isLight ? "border-stone-200 text-stone-600" : "border-slate-800/80 text-slate-300"
                }`}
              >
                <div className="flex items-center gap-1.5">
                  <span className="opacity-70">Events</span>
                  <span className="font-extrabold text-[#da1884]">{events.length}</span>
                </div>

                <div className="flex items-center gap-1.5">
                  <span className="opacity-70">Interval</span>
                  <select
                    value={settings.intervalMinutes}
                    onChange={(e) => setSettings({ ...settings, intervalMinutes: Number(e.target.value) })}
                    className={`rounded px-2 py-0.5 font-bold border focus:outline-none ${
                      isLight
                        ? "bg-[#faf9f6] border-stone-300 text-[#111111]"
                        : "bg-slate-900 border-slate-800 text-sky-400"
                    }`}
                  >
                    <option value={5}>5 minutes</option>
                    <option value={10}>10 minutes</option>
                    <option value={15}>15 minutes</option>
                    <option value={30}>30 minutes</option>
                    <option value={60}>60 minutes</option>
                  </select>
                </div>

                <div className="flex items-center gap-1.5">
                  <span className="opacity-70">Step</span>
                  <select
                    value={settings.stepSeconds}
                    onChange={(e) => setSettings({ ...settings, stepSeconds: Number(e.target.value) })}
                    className={`rounded px-2 py-0.5 font-bold border focus:outline-none ${
                      isLight
                        ? "bg-[#faf9f6] border-stone-300 text-[#111111]"
                        : "bg-slate-900 border-slate-800 text-sky-400"
                    }`}
                  >
                    <option value={1}>1 second</option>
                    <option value={5}>5 seconds</option>
                    <option value={10}>10 seconds</option>
                    <option value={30}>30 seconds</option>
                  </select>
                </div>

                <div className="flex items-center gap-1.5">
                  <span className="opacity-70">School</span>
                  <select
                    value={settings.school}
                    onChange={(e) => setSettings({ ...settings, school: e.target.value as any })}
                    className={`rounded px-2 py-0.5 font-bold border focus:outline-none capitalize ${
                      isLight
                        ? "bg-[#faf9f6] border-stone-300 text-[#111111]"
                        : "bg-slate-900 border-slate-800 text-sky-400"
                    }`}
                  >
                    <option value="mix">Mix</option>
                    <option value="shestopalov">SPb</option>
                    <option value="solar_arc">Classic</option>
                    <option value="vedic">Vedic KP</option>
                  </select>
                </div>

                {/* Recalculate button */}
                <button
                  type="button"
                  onClick={calculateRectification}
                  disabled={isScanning}
                  className={`p-1.5 font-bold rounded-lg transition ml-auto flex items-center gap-1 shadow-xs ${
                    isLight
                      ? "bg-[#111111] text-white hover:bg-[#da1884]"
                      : "bg-sky-500 hover:bg-sky-400 text-slate-950"
                  }`}
                  title="Run Rectification Scan"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isScanning ? "animate-spin" : ""}`} />
                </button>
              </div>
            </div>

            {/* Candidates Deck (Recommended Time + Intervals) */}
            <div className="space-y-3">
              {recommended ? (
                <>
                  {/* Top Optimal Recommendation */}
                  <CandidateCard
                    candidate={recommended}
                    isRecommended
                    isActive={activeChart.timeStr === recommended.resultTime}
                    onApplyToChart={() => handleApplyCandidate(recommended)}
                    onResetTime={handleResetToOriginal}
                    theme={theme}
                  />

                  {/* Secondary Intervals */}
                  {intervals.map((cand) => (
                    <CandidateCard
                      key={cand.intervalName}
                      candidate={cand}
                      isActive={activeChart.timeStr === cand.resultTime}
                      onApplyToChart={() => handleApplyCandidate(cand)}
                      theme={theme}
                    />
                  ))}
                </>
              ) : (
                <div className="text-center py-8 text-stone-400 text-xs">
                  Running rectification sweep across interval...
                </div>
              )}
            </div>

            {/* Life Events Manager Box */}
            <div
              className={`rounded-2xl p-5 border transition-all ${
                isLight ? "bg-white border-[#111111]/10 shadow-xs" : "bg-[#0b0e17] border-slate-800"
              }`}
            >
              <EventManager
                events={events}
                onAddEvent={(ev) => setEvents([...events, ev])}
                onRemoveEvent={(id) => setEvents(events.filter((e) => e.id !== id))}
                theme={theme}
              />
            </div>

            {/* Lock Time & Export Banner */}
            {recommended && (
              <div
                className={`rounded-2xl p-5 flex items-center justify-between border shadow-sm transition-all ${
                  isLight
                    ? "bg-gradient-to-r from-[#fff9fb] via-white to-[#fff5f9] border-[#da1884]/30"
                    : "bg-gradient-to-r from-sky-950/40 to-slate-900/60 border-sky-500/20"
                }`}
              >
                <div>
                  <div className="text-xs sm:text-sm font-extrabold flex items-center gap-1.5">
                    <span className="text-[#da1884]">✦</span> Lock Calibrated Birth Time
                  </div>
                  <div className={`text-[11px] sm:text-xs mt-0.5 ${isLight ? "text-stone-600" : "text-slate-400"}`}>
                    Synchronize <span className="font-mono font-bold text-[#da1884]">{recommended.resultTime}</span> across
                    Astraeon Kundli, Transits, Dasha & Astroposters.
                  </div>
                </div>

                <button
                  type="button"
                  data-testid="lock-time-btn"
                  onClick={() => handleLockTime(recommended.resultTime)}
                  className={`px-4 py-2 rounded-xl font-bold text-xs transition flex items-center gap-1.5 shadow-xs ${
                    lockedTime === recommended.resultTime
                      ? "bg-emerald-600 text-white"
                      : "bg-[#111111] hover:bg-[#da1884] text-white"
                  }`}
                >
                  <CheckCircle2 className="w-4 h-4" />
                  {lockedTime === recommended.resultTime ? "Calibrated & Saved" : "Lock Time"}
                </button>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
