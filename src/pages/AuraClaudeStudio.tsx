/**
 * /aura-claude — the accurate Aura Studio.
 *
 * The difference from /aura is not cosmetic. The original studio derives its
 * colours from calculateVedicAura(), which guesses the Moon's longitude from
 * calendar arithmetic and was measured 176 degrees out on a real birth date,
 * 13 nakshatras wrong. Its colours are therefore unrelated to the customer,
 * and the sliders exist because there was nothing real to drive them.
 *
 * Here the palette is DERIVED, not chosen. Birth data goes to the Swiss
 * Ephemeris, the Aura Signature engine scores the real chart, and the four
 * colours that come back are the same four, to the decimal, that the client's
 * written reading prints. There is deliberately no colour picker: a colour you
 * can drag is a colour that can disagree with the book.
 *
 * The aura colours are a symbolic reading of real astronomy, never a
 * measurement of a physical field, and this page says so on its face.
 */

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { unlockArtwork } from "@/lib/commerce";
import ProtectedArt from "@/components/ProtectedArt";
import { Download, Loader2, Sparkles, Upload, AlertCircle } from "lucide-react";
import Navbar from "@/components/Navbar";
import { searchCities, labelForGeoResult, type GeoResult } from "@/lib/birthsky/geocode";
import { fetchAuraSignature, type AuraSignature } from "@/lib/aura/signature";
import { AURA_PALETTE } from "@/lib/aura/palette";
import {
  renderAuraPortrait,
  DEFAULT_PORTRAIT_OPTIONS,
  type PortraitOptions,
} from "@/lib/aura/portraitRender";
import { renderAuraCard, DEFAULT_CARD_OPTIONS, type CardOptions } from "@/lib/aura/cardRender";
import { defaultTextConfig, formatBirthLine, type AuraTextConfig } from "@/lib/aura/text";

const hexOf = (id: string) => (AURA_PALETTE as any)[id]?.hex ?? "#B8BEC8";
const nameOf = (id: string) => (AURA_PALETTE as any)[id]?.name ?? id;

export default function AuraClaudeStudio() {
  // ── birth data ───────────────────────────────────────────────────────────
  const [name, setName] = useState("");
  const [dateStr, setDateStr] = useState("2000-11-29");
  const [timeStr, setTimeStr] = useState("02:18");
  const [cityInput, setCityInput] = useState("");
  const [place, setPlace] = useState<GeoResult | null>(null);
  const [suggestions, setSuggestions] = useState<GeoResult[]>([]);
  const [showSug, setShowSug] = useState(false);

  // ── derived signature ────────────────────────────────────────────────────
  const [sig, setSig] = useState<AuraSignature | null>(null);
  const [deriving, setDeriving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // ── mode, text and card options ──────────────────────────────────────────
  const [mode, setMode] = useState<"card" | "portrait">("card");
  const [cardOpts, setCardOpts] = useState<CardOptions>(DEFAULT_CARD_OPTIONS);
  const [cardText, setCardText] = useState<AuraTextConfig | null>(null);
  const [portraitText, setPortraitText] = useState<AuraTextConfig | null>(null);

  // ── photo + render ───────────────────────────────────────────────────────
  const [photo, setPhoto] = useState<HTMLImageElement | null>(null);
  const [cutout, setCutout] = useState<HTMLImageElement | null>(null);
  const [cutStatus, setCutStatus] = useState<"idle" | "working" | "done" | "failed">("idle");
  const [opts, setOpts] = useState<PortraitOptions>(DEFAULT_PORTRAIT_OPTIONS);
  const [rendering, setRendering] = useState(false);
  const holderRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // ── city autocomplete ────────────────────────────────────────────────────
  useEffect(() => {
    if (cityInput.trim().length < 3 || place) return;
    const t = setTimeout(async () => {
      try {
        const r = await searchCities(cityInput.trim());
        setSuggestions(r);
        setShowSug(r.length > 0);
      } catch { /* the field still accepts a manual choice */ }
    }, 280);
    return () => clearTimeout(t);
  }, [cityInput, place]);

  // ── derive ───────────────────────────────────────────────────────────────
  const derive = async () => {
    if (!place) { setError("Pick a birth place from the list so the chart has coordinates."); return; }
    setDeriving(true); setError(null);
    try {
      const s = await fetchAuraSignature({
        name: name || undefined,
        year: Number(dateStr.slice(0, 4)),
        month: Number(dateStr.slice(5, 7)),
        day: Number(dateStr.slice(8, 10)),
        hour: Number(timeStr.slice(0, 2)),
        minute: Number(timeStr.slice(3, 5)),
        lat: place.latitude,
        lng: place.longitude,
        tz_str: place.timezone || "AUTO",
      });
      (s as any).clientName = name;
      const bl = formatBirthLine(dateStr, timeStr, place ? labelForGeoResult(place) : "");
      setCardText(defaultTextConfig(s, name, bl, "card"));
      setPortraitText(defaultTextConfig(s, name, bl, "portrait"));
      setSig(s);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not reach the ephemeris.");
    } finally {
      setDeriving(false);
    }
  };

  // ── photo upload, then background removal ────────────────────────────────
  const onUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setCutout(null);
    setCutStatus("working");

    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = async () => {
      setPhoto(img);
      // Cut the subject out so the room can go to black and the glow can follow
      // her real outline. If the model cannot load we still render, with a
      // blur-and-darken treatment instead of a cutout.
      try {
        const { removeBackground } = await import("@imgly/background-removal");
        const blob = await removeBackground(file, { output: { format: "image/png" } });
        const cut = new Image();
        cut.onload = () => { setCutout(cut); setCutStatus("done"); };
        cut.onerror = () => setCutStatus("failed");
        cut.src = URL.createObjectURL(blob);
      } catch {
        setCutStatus("failed");
      }
    };
    img.src = url;
  };

  // ── render whenever anything real changes ────────────────────────────────
  useEffect(() => {
    if (!sig) return;
    if (mode === "portrait" && !photo) return;
    setRendering(true);
    const id = setTimeout(() => {
      try {
        const cv = mode === "card"
          ? renderAuraCard(sig, cardText!, cardOpts)
          : renderAuraPortrait(photo!, cutout, sig, opts, portraitText!);
        canvasRef.current = cv;
        const host = holderRef.current;
        if (host) {
          host.innerHTML = "";
          cv.style.width = "100%";
          cv.style.height = "auto";
          cv.style.display = "block";
          host.appendChild(cv);
        }
      } finally {
        setRendering(false);
      }
    }, 30);
    return () => clearTimeout(id);
  }, [sig, photo, cutout, opts, mode, cardOpts, cardText, portraitText]);

  const download = async () => {
    const cv = canvasRef.current;
    if (!cv) return;
    const art = cv.toDataURL("image/jpeg", 0.95);
    if (!(await unlockArtwork("aura-claude:" + art))) return;
    const a = document.createElement("a");
    a.download = `${(name || "aura").replace(/\s+/g, "-")}_Aura-${mode === "card" ? "Card" : "Portrait"}.jpg`;
    a.href = art;
    a.click();
  };

  const ready = !!sig;

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navbar />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 pt-28 pb-24">
        <div className="text-center mb-10">
          <p className="font-mono text-[11px] tracking-[0.4em] uppercase text-muted-foreground mb-3 flex items-center justify-center gap-2">
            <Sparkles className="w-3.5 h-3.5 text-amber-500/80" /> The Astrael Studio
          </p>
          <h1 className="font-display text-4xl sm:text-5xl md:text-6xl font-normal tracking-tight">
            Aura Signature
          </h1>
          <p className="mt-3 text-muted-foreground max-w-2xl mx-auto text-sm leading-relaxed">
            The palette is computed from the real birth chart, not chosen. It matches
            the client's written reading to the decimal.
          </p>
          <p className="font-mono text-[10px] tracking-[0.2em] uppercase text-muted-foreground/70 mt-2">
            Symbolic interpretation of real astronomy · not a measured physical field
          </p>
        </div>

        <div className="flex justify-center mb-8">
          <div className="inline-flex rounded-lg border border-border p-1 bg-card">
            {(["card", "portrait"] as const).map((m) => (
              <button key={m} onClick={() => setMode(m)}
                className={`px-5 py-2.5 rounded-md text-sm font-medium transition-all ${
                  mode === m ? "bg-foreground text-background" : "text-muted-foreground hover:text-foreground"
                }`}>
                {m === "card" ? "Aura Card" : "Aura Portrait"}
              </button>
            ))}
          </div>
        </div>

        <div className="grid lg:grid-cols-[1fr_400px] gap-8">
          {/* ── preview ───────────────────────────────────────────────── */}
          <div className="rounded-xl border border-border bg-card p-5 min-h-[560px] flex flex-col">
            <div className="flex-1 flex items-center justify-center">
              {!sig ? (
                <p className="text-sm text-muted-foreground text-center max-w-xs">
                  Enter the birth details and derive the signature. The colours come
                  from the chart, so nothing renders until the chart does.
                </p>
              ) : mode === "portrait" && !photo ? (
                <div className="text-center">
                  <SignatureBars sig={sig} />
                  <p className="text-sm text-muted-foreground mt-6">
                    Now add the client's photograph, or switch to Aura Card, which
                    needs no photo.
                  </p>
                </div>
              ) : (
                <div className="w-full max-w-[440px] relative">
                  <ProtectedArt><div ref={holderRef} /></ProtectedArt>
                  {(rendering || cutStatus === "working") && (
                    <div className="absolute inset-0 grid place-items-center bg-background/55 backdrop-blur-[1px]">
                      <span className="flex items-center gap-2 text-xs text-muted-foreground">
                        <Loader2 className="w-4 h-4 animate-spin" />
                        {cutStatus === "working" ? "Separating her from the room…" : "Rendering…"}
                      </span>
                    </div>
                  )}
                </div>
              )}
            </div>
            {sig && (mode === "card" || photo) && (
              <div className="flex items-center justify-between pt-4 mt-4 border-t border-border">
                <span className="font-mono text-[11px] tracking-[0.18em] text-muted-foreground">
                  {sig.auraCode} · SEED {sig.seed}
                </span>
                <button
                  onClick={download}
                  className="flex items-center gap-2 px-4 py-2 rounded-md bg-foreground text-background text-sm font-medium"
                >
                  <Download className="w-4 h-4" /> Download
                </button>
              </div>
            )}
          </div>

          {/* ── controls ──────────────────────────────────────────────── */}
          <div className="space-y-5">
            <section className="rounded-xl border border-border bg-card p-5 space-y-3">
              <h2 className="font-mono text-[11px] tracking-[0.22em] uppercase text-muted-foreground">
                Birth details
              </h2>
              <Field label="Name">
                <input value={name} onChange={(e) => setName(e.target.value)}
                  placeholder="Client name" className={inputCls} />
              </Field>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Date of birth">
                  <input type="date" value={dateStr}
                    onChange={(e) => { setDateStr(e.target.value); setSig(null); }}
                    className={inputCls} />
                </Field>
                <Field label="Time of birth">
                  <input type="time" value={timeStr}
                    onChange={(e) => { setTimeStr(e.target.value); setSig(null); }}
                    className={inputCls} />
                </Field>
              </div>
              <Field label="Birth place">
                <div className="relative">
                  <input
                    value={cityInput}
                    onChange={(e) => { setCityInput(e.target.value); setPlace(null); setSig(null); }}
                    onFocus={() => suggestions.length > 0 && setShowSug(true)}
                    placeholder="Start typing a city"
                    className={inputCls}
                  />
                  {showSug && suggestions.length > 0 && (
                    <ul className="absolute z-20 mt-1 w-full max-h-56 overflow-auto rounded-md border border-border bg-popover shadow-lg">
                      {suggestions.map((r, i) => (
                        <li key={i}>
                          <button
                            onClick={() => {
                              setPlace(r);
                              setCityInput(labelForGeoResult(r));
                              setShowSug(false);
                            }}
                            className="w-full text-left px-3 py-2 text-sm hover:bg-accent"
                          >
                            {labelForGeoResult(r)}
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </Field>
              <button
                onClick={derive}
                disabled={deriving || !place}
                className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-md bg-foreground text-background text-sm font-medium disabled:opacity-40"
              >
                {deriving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                {deriving ? "Reading the chart…" : "Derive aura from chart"}
              </button>
              {error && (
                <p className="flex items-start gap-2 text-xs text-destructive">
                  <AlertCircle className="w-3.5 h-3.5 mt-0.5 shrink-0" /> {error}
                </p>
              )}
            </section>

            {sig && <DerivedPanel sig={sig} />}

            {sig && mode === "card" && (
              <section className="rounded-xl border border-border bg-card p-5 space-y-4">
                <h2 className="font-mono text-[11px] tracking-[0.22em] uppercase text-muted-foreground">
                  Card
                </h2>
                <div className="flex gap-2">
                  {(["dark", "light"] as const).map((t) => (
                    <button key={t} onClick={() => setCardOpts({ ...cardOpts, theme: t })}
                      className={`flex-1 px-3 py-2 rounded-md text-sm border transition-colors ${
                        cardOpts.theme === t
                          ? "border-foreground bg-foreground text-background"
                          : "border-border text-muted-foreground hover:text-foreground"
                      }`}>
                      {t === "dark" ? "Ink" : "Paper"}
                    </button>
                  ))}
                </div>
                <Slider label="Field strength" value={cardOpts.glow} min={20} max={150}
                  onChange={(v) => setCardOpts({ ...cardOpts, glow: v })} />
                <Slider label="Rays" value={cardOpts.rays} min={0} max={100}
                  onChange={(v) => setCardOpts({ ...cardOpts, rays: v })} />
                <Slider label="Contour rings" value={cardOpts.contours} min={0} max={100}
                  onChange={(v) => setCardOpts({ ...cardOpts, contours: v })} />
                <Slider label="Grain" value={cardOpts.grain} min={0} max={100}
                  onChange={(v) => setCardOpts({ ...cardOpts, grain: v })} />
              </section>
            )}

            {sig && mode === "portrait" && (
              <section className="rounded-xl border border-border bg-card p-5 space-y-4">
                <h2 className="font-mono text-[11px] tracking-[0.22em] uppercase text-muted-foreground">
                  Portrait
                </h2>
                <label className="flex items-center justify-center gap-2 px-4 py-6 rounded-md border border-dashed border-border cursor-pointer text-sm text-muted-foreground hover:bg-accent/40">
                  <Upload className="w-4 h-4" />
                  {photo ? "Replace photograph" : "Upload photograph"}
                  <input type="file" accept="image/*" className="hidden" onChange={onUpload} />
                </label>
                {cutStatus === "failed" && (
                  <p className="text-xs text-muted-foreground">
                    Background model unavailable, so the room is blurred and darkened
                    instead of cut out. The colours are unaffected.
                  </p>
                )}
                <Slider label="Glow" value={opts.glow} min={0} max={150}
                  onChange={(v) => setOpts({ ...opts, glow: v })} />
                <Slider label="Background to black" value={opts.background} min={0} max={100}
                  onChange={(v) => setOpts({ ...opts, background: v })} />
                <Slider label="Grain" value={opts.grain} min={0} max={100}
                  onChange={(v) => setOpts({ ...opts, grain: v })} />
                <label className="flex items-center gap-2 text-sm">
                  <input type="checkbox" checked={opts.showPlate}
                    onChange={(e) => setOpts({ ...opts, showPlate: e.target.checked })} />
                  Printed mount with caption
                </label>
              </section>
            )}

            {sig && (mode === "card" ? cardText : portraitText) && (
              <TextPanel
                kind={mode}
                value={(mode === "card" ? cardText : portraitText)!}
                onChange={(t) => (mode === "card" ? setCardText(t) : setPortraitText(t))}
              />
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

const inputCls =
  "w-full px-3 py-2 rounded-md border border-border bg-background text-sm outline-none focus:ring-2 focus:ring-amber-500/30";

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-[11px] tracking-[0.14em] uppercase text-muted-foreground mb-1.5">
        {label}
      </label>
      {children}
    </div>
  );
}

function Slider({ label, value, min, max, onChange }: {
  label: string; value: number; min: number; max: number; onChange: (v: number) => void;
}) {
  return (
    <div>
      <div className="flex justify-between text-xs mb-1.5">
        <span>{label}</span>
        <span className="text-muted-foreground">{value}%</span>
      </div>
      <input type="range" min={min} max={max} value={value}
        onChange={(e) => onChange(Number(e.target.value))} className="w-full" />
    </div>
  );
}

/**
 * Per-line control over what the artefact prints. Each row is a checkbox plus
 * the text itself, so a line can be hidden, renamed, or replaced with a shop
 * wordmark without touching the derived colours.
 *
 * The disclosure row is offered like any other, but it is called out, because
 * turning it off removes the one line that tells the recipient this is a
 * symbolic reading rather than a measurement.
 */
function TextPanel({ kind, value, onChange }: {
  kind: "card" | "portrait";
  value: AuraTextConfig;
  onChange: (t: AuraTextConfig) => void;
}) {
  const set = (patch: Partial<AuraTextConfig>) => onChange({ ...value, ...patch });

  const rows: {
    key: keyof AuraTextConfig; show: keyof AuraTextConfig; label: string; cardOnly?: boolean;
  }[] = [
    { key: "eyebrow", show: "showEyebrow", label: "Header", cardOnly: true },
    { key: "name", show: "showName", label: "Name" },
    { key: "archetype", show: "showArchetype", label: "Archetype" },
    { key: "birthLine", show: "showBirthLine", label: "Birth line" },
    { key: "code", show: "showCode", label: "Aura code" },
    { key: "disclosure", show: "showDisclosure", label: "Disclosure" },
  ];

  return (
    <section className="rounded-xl border border-border bg-card p-5 space-y-4">
      <div className="flex items-baseline justify-between">
        <h2 className="font-mono text-[11px] tracking-[0.22em] uppercase text-muted-foreground">
          Text
        </h2>
        <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground/70">
          {kind === "card" ? "on the card" : "on the mount"}
        </span>
      </div>

      {rows.filter((r) => !(r.cardOnly && kind !== "card")).map((r) => (
        <div key={String(r.key)} className="space-y-1.5">
          <label className="flex items-center gap-2 text-[11px] tracking-[0.14em] uppercase text-muted-foreground">
            <input
              type="checkbox"
              checked={Boolean(value[r.show])}
              onChange={(e) => set({ [r.show]: e.target.checked } as any)}
            />
            {r.label}
            {r.key === "disclosure" && !value.showDisclosure && (
              <span className="normal-case tracking-normal text-amber-600/90 text-[11px]">
                hidden
              </span>
            )}
          </label>
          <input
            value={String(value[r.key] ?? "")}
            disabled={!value[r.show]}
            onChange={(e) => set({ [r.key]: e.target.value } as any)}
            className={inputCls + " disabled:opacity-40"}
          />
        </div>
      ))}

      <div className="pt-1 space-y-2 border-t border-border">
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={value.showBands}
            onChange={(e) => set({ showBands: e.target.checked })} />
          Colour bands
        </label>
        {kind === "card" && (
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={value.showChakras}
              onChange={(e) => set({ showChakras: e.target.checked })} />
            Chakra ticks around the rim
          </label>
        )}
      </div>

      {!value.showDisclosure && (
        <p className="text-[11px] leading-relaxed text-muted-foreground">
          Without the disclosure line nothing on this artefact tells the recipient
          the colours are a symbolic reading rather than a measurement. Worth
          keeping unless it appears somewhere else in the delivery.
        </p>
      )}
    </section>
  );
}

function SignatureBars({ sig }: { sig: AuraSignature }) {
  return (
    <div className="w-full max-w-sm mx-auto">
      <div className="flex h-4 rounded overflow-hidden shadow-sm">
        {sig.signature.map((s) => (
          <div key={s.id} style={{ flex: s.share, background: hexOf(s.id) }} />
        ))}
      </div>
      <p className="font-mono text-[11px] tracking-[0.2em] text-muted-foreground mt-3">
        {sig.auraCode}
      </p>
      <p className="font-display italic text-xl mt-3">{sig.archetype}</p>
    </div>
  );
}

/** Everything on this panel is computed. Nothing here is editable by design. */
function DerivedPanel({ sig }: { sig: AuraSignature }) {
  const roles = useMemo(() => sig.signature, [sig]);
  return (
    <section className="rounded-xl border border-border bg-card p-5 space-y-5">
      <div className="flex items-baseline justify-between">
        <h2 className="font-mono text-[11px] tracking-[0.22em] uppercase text-muted-foreground">
          Derived signature
        </h2>
        <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground/70">
          computed, not chosen
        </span>
      </div>

      <p className="text-xs text-muted-foreground leading-relaxed">
        Moon in {sig.moonNakshatra} pada {sig.moonPada} · {sig.ascendant.sign} ascendant
        {sig.coTenants.length > 0 && (
          <> · {sig.coTenants.join(" and ")} also in {sig.moonNakshatra}</>
        )}
      </p>

      <div className="space-y-3">
        {roles.map((s) => (
          <div key={s.id} className="flex items-center gap-3">
            <span className="w-7 h-7 rounded-full shrink-0 ring-1 ring-black/10"
              style={{ background: hexOf(s.id) }} />
            <div className="flex-1 min-w-0">
              <div className="flex justify-between items-baseline">
                <span className="text-[10px] tracking-[0.16em] uppercase text-muted-foreground">
                  {s.role}
                </span>
                <span className="text-sm">{s.share.toFixed(0)}%</span>
              </div>
              <div className="text-sm truncate">{nameOf(s.id)}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="pt-3 border-t border-border space-y-1.5">
        {sig.chakras.map((c) => (
          <div key={c.name} className="flex items-center gap-2.5">
            <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: hexOf(c.colour) }} />
            <span className="text-xs w-24 shrink-0">{c.name}</span>
            <div className="flex-1 h-1 rounded bg-muted overflow-hidden">
              <div className="h-full rounded" style={{ width: `${c.score}%`, background: hexOf(c.colour) }} />
            </div>
            <span className="text-[11px] text-muted-foreground w-7 text-right">
              {c.score.toFixed(0)}
            </span>
          </div>
        ))}
      </div>

      <p className="text-[11px] text-muted-foreground/80 leading-relaxed pt-2 border-t border-border">
        Atmakaraka {sig.atmakaraka} · chart lord {sig.ascendantLord}. Colours follow
        traditional graha and elemental correspondence. They are a symbolic reading,
        not a measurement.
      </p>
    </section>
  );
}
