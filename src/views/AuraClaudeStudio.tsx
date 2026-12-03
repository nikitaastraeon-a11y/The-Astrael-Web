"use client";
import { useAuth } from "@/contexts/AuthContext";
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
import { Download, Loader2, Upload, AlertCircle } from "lucide-react";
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
  const { profile } = useAuth();
  // ── birth data ───────────────────────────────────────────────────────────
  const [name, setName] = useState(profile?.full_name ?? "");
  const [dateStr, setDateStr] = useState(profile?.birth?.date ?? "2000-11-29");
  const [timeStr, setTimeStr] = useState(profile?.birth?.time ?? "02:18");
  const [cityInput, setCityInput] = useState(profile?.birth?.city ?? "");
  const [place, setPlace] = useState<GeoResult | null>(() => {
    const birth = profile?.birth;
    return birth ? { name: birth.city, latitude: birth.lat, longitude: birth.lng, timezone: birth.timezone } : null;
  });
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
    <div className="al-studio">
        <header className="al-studio-head">
          <p className="al-eyebrow">Studio · Aura signature</p>
          <h1>Aura signature</h1>
          <p>
            The palette is computed from the real birth chart, not chosen. It matches
            the client's written reading to the decimal.
          </p>
          <p className="al-note mt-4">
            A symbolic interpretation of real astronomy, not a measured physical field.
          </p>
        </header>

        <div className="al-chips mb-8" role="group" aria-label="Studio mode">
          {(["card", "portrait"] as const).map((m) => (
            <button key={m} type="button" onClick={() => setMode(m)} aria-pressed={mode === m}
              className="al-tab">
              {m === "card" ? "Aura card" : "Aura portrait"}
            </button>
          ))}
        </div>

        <div className="grid lg:grid-cols-[minmax(0,1fr)_400px] gap-6 items-start">
          {/* ── preview ───────────────────────────────────────────────── */}
          <div className="border border-border bg-card p-5 min-h-[560px] flex flex-col min-w-0">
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
                    <div className="absolute inset-0 grid place-items-center bg-background/60">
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
              <div className="flex flex-wrap items-center justify-between gap-3 pt-4 mt-4 border-t border-border">
                <span className="al-num text-xs text-muted-foreground">
                  {sig.auraCode} · seed {sig.seed}
                </span>
                <button
                  type="button"
                  onClick={download}
                  className="al-btn al-ghost al-sm"
                >
                  <Download className="w-4 h-4" /> Download
                </button>
              </div>
            )}
          </div>

          {/* ── controls ──────────────────────────────────────────────── */}
          <div className="min-w-0 space-y-4">
            <section className="al-panel space-y-3">
              <h2>Birth details</h2>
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
                    <ul className="absolute z-20 mt-1 w-full max-h-56 overflow-auto border border-border bg-card">
                      {suggestions.map((r, i) => (
                        <li key={i}>
                          <button
                            onClick={() => {
                              setPlace(r);
                              setCityInput(labelForGeoResult(r));
                              setShowSug(false);
                            }}
                            type="button"
                            className="w-full text-left px-3 py-2 text-sm hover:bg-secondary"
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
                type="button"
                className="al-btn w-full"
              >
                {deriving && <Loader2 className="w-4 h-4 animate-spin" />}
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
              <section className="al-panel space-y-4">
                <h2>Card</h2>
                <div className="al-chips">
                  {(["dark", "light"] as const).map((t) => (
                    <button key={t} type="button" onClick={() => setCardOpts({ ...cardOpts, theme: t })}
                      aria-pressed={cardOpts.theme === t}
                      className="al-tab flex-1">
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
              <section className="al-panel space-y-4">
                <h2>Portrait</h2>
                <label className="flex items-center justify-center gap-2 px-4 py-6 border border-dashed border-border bg-background cursor-pointer text-sm text-muted-foreground hover:border-foreground">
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
    </div>
  );
}

const inputCls = "al-input";

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="al-label mb-1.5">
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
        <span className="al-num text-muted-foreground">{value}%</span>
      </div>
      <input type="range" min={min} max={max} value={value}
        onChange={(e) => onChange(Number(e.target.value))} className="w-full accent-foreground" />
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
    <section className="al-panel space-y-4">
      <div className="flex items-baseline justify-between">
        <h2>Text</h2>
        <span className="text-xs text-muted-foreground">
          {kind === "card" ? "on the card" : "on the mount"}
        </span>
      </div>

      {rows.filter((r) => !(r.cardOnly && kind !== "card")).map((r) => (
        <div key={String(r.key)} className="space-y-1.5">
          <label className="al-label flex items-center gap-2">
            <input
              type="checkbox"
              checked={Boolean(value[r.show])}
              onChange={(e) => set({ [r.show]: e.target.checked } as any)}
            />
            {r.label}
            {r.key === "disclosure" && !value.showDisclosure && (
              <span className="normal-case tracking-normal text-al-accent text-[11px]">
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
      <div className="flex h-4 overflow-hidden">
        {sig.signature.map((s) => (
          <div key={s.id} style={{ flex: s.share, background: hexOf(s.id) }} />
        ))}
      </div>
      <p className="al-num text-xs text-muted-foreground mt-3">
        {sig.auraCode}
      </p>
      <p className="text-xl font-bold mt-3">{sig.archetype}</p>
    </div>
  );
}

/** Everything on this panel is computed. Nothing here is editable by design. */
function DerivedPanel({ sig }: { sig: AuraSignature }) {
  const roles = useMemo(() => sig.signature, [sig]);
  return (
    <section className="al-panel space-y-5">
      <div className="flex items-baseline justify-between gap-3">
        <h2>Derived signature</h2>
        <span className="text-xs text-muted-foreground">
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
            <span className="w-7 h-7 rounded-full shrink-0"
              style={{ background: hexOf(s.id) }} />
            <div className="flex-1 min-w-0">
              <div className="flex justify-between items-baseline">
                <span className="al-label text-[.68rem]">
                  {s.role}
                </span>
                <span className="al-num text-sm">{s.share.toFixed(0)}%</span>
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
            <div className="flex-1 h-1 bg-secondary overflow-hidden">
              <div className="h-full" style={{ width: `${c.score}%`, background: hexOf(c.colour) }} />
            </div>
            <span className="al-num text-[11px] text-muted-foreground w-7 text-right">
              {c.score.toFixed(0)}
            </span>
          </div>
        ))}
      </div>

      <p className="text-xs text-muted-foreground leading-relaxed pt-2 border-t border-border">
        Atmakaraka {sig.atmakaraka} · chart lord {sig.ascendantLord}. Colours follow
        traditional graha and elemental correspondence. They are a symbolic reading,
        not a measurement.
      </p>
    </section>
  );
}
