import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { astraeonApi } from "@/lib/astraeonApi";
import { formatInr } from "@/data/offers";
import { supabase } from "@/integrations/supabase/client";

type Props = {
  slug: string;
  title: string;
  kicker: string;
  priceInr: number;
  delivery: string;
  qrSvg: string | null;
  payUri: string;
  upiVpa: string;
};

type Place = { city: string; lat: number; lng: number; timezone: string };

const TIME_SOURCES = [
  "Birth certificate",
  "Hospital record",
  "A parent's memory",
  "Family horoscope / janam kundli",
  "I am not sure",
];

/** Screenshots off a phone can be several megabytes and the edge function
 *  request body is capped well below that, so shrink before upload. Falls
 *  back to the original file if the browser cannot decode it. */
async function shrinkImage(file: File): Promise<File> {
  if (!file.type.startsWith("image/")) return file;
  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height));
    if (scale === 1 && file.size < 900_000) return file;

    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    const ctx = canvas.getContext("2d");
    if (!ctx) return file;
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);

    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, "image/jpeg", 0.82),
    );
    if (!blob || blob.size >= file.size) return file;
    return new File([blob], "payment-screenshot.jpg", { type: "image/jpeg" });
  } catch {
    return file;
  }
}

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve((reader.result as string).split(",")[1] ?? "");
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export function CheckoutCard(props: Props) {
  const navigate = useNavigate();

  const [place, setPlace] = useState<Place | null>(null);
  const [placeNote, setPlaceNote] = useState<string | null>(null);
  const [lookingUp, setLookingUp] = useState(false);

  const [proof, setProof] = useState<File | null>(null);
  const [proofPreview, setProofPreview] = useState<string | null>(null);

  const [copied, setCopied] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function resolvePlace(query: string) {
    const q = query.trim();
    if (q.length < 2) return;
    setLookingUp(true);
    setPlaceNote(null);
    try {
      const found = (await astraeonApi.geocode(q)) as Place;
      setPlace(found);
      setPlaceNote(`Matched ${found.city} · ${found.timezone}`);
    } catch {
      // Never block a paying customer on geocoding. The order is reviewed by
      // hand anyway, so a free-text place is good enough to take the money.
      setPlace(null);
      setPlaceNote("Could not match that automatically. Leave it, I will confirm with you.");
    } finally {
      setLookingUp(false);
    }
  }

  async function onPickProof(file: File | null) {
    if (!file) {
      setProof(null);
      setProofPreview(null);
      return;
    }
    const shrunk = await shrinkImage(file);
    if (shrunk.size > 4_000_000) {
      setError("That screenshot is too large. Please upload one under 4 MB.");
      return;
    }
    setError(null);
    setProof(shrunk);
    setProofPreview(URL.createObjectURL(shrunk));
  }

  async function copyVpa() {
    try {
      await navigator.clipboard.writeText(props.upiVpa);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (sending) return;

    if (!proof) {
      setError("Please attach the screenshot of your UPI payment.");
      return;
    }

    setSending(true);
    setError(null);

    const form = new FormData(e.currentTarget);
    const order = {
      offer: props.slug,
      email: (form.get("email") as string)?.trim(),
      name: (form.get("name") as string)?.trim(),
      whatsapp: (form.get("whatsapp") as string)?.trim() ?? "",
      birth_date: form.get("birth_date") as string,
      birth_time: form.get("birth_time") as string,
      time_source: (form.get("time_source") as string) ?? "",
      birth_place: (form.get("birth_place") as string)?.trim(),
      place_resolved: place?.city ?? "",
      place_lat: place?.lat ?? null,
      place_lng: place?.lng ?? null,
      place_tz: place?.timezone ?? "",
      focus: (form.get("focus") as string)?.trim() ?? "",
      upi_ref: (form.get("upi_ref") as string)?.trim() ?? "",
      consent: form.get("consent") != null,
    };

    try {
      const screenshot = {
        filename: proof.name || "payment-screenshot.jpg",
        contentType: proof.type || "image/jpeg",
        base64: await fileToBase64(proof),
      };

      const { data, error: fnError } = await supabase.functions.invoke("submit-order", {
        body: { order, screenshot },
      });
      if (fnError) throw fnError;
      if (data?.error) throw new Error(data.error);

      navigate(`/reading/thank-you?ref=${encodeURIComponent(data?.ref ?? "")}`);
    } catch (err) {
      setError(
        err instanceof Error
          ? `${err.message} Your payment is safe. Email nikita.astraeon@gmail.com with your screenshot and I will pick it up from there.`
          : "Something went wrong. Your payment is safe — email nikita.astraeon@gmail.com with your screenshot.",
      );
      setSending(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="sales-card rounded-xl">
      {/* ── Product ──────────────────────────────────────────────────── */}
      <div className="p-6 sm:p-7">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--ink-faint)]">
              {props.kicker}
            </p>
            <h2 className="mt-1 text-2xl">{props.title}</h2>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <span className="rounded-full border border-[var(--line-strong)] px-2.5 py-1 text-[11px] font-semibold tracking-wide text-[var(--ink-soft)]">
              INR
            </span>
            <span className="text-3xl font-extrabold tracking-tight">
              {formatInr(props.priceInr)}
            </span>
          </div>
        </div>
        <p className="mt-3 text-sm text-[var(--ink-soft)]">
          One payment. Delivered to your inbox within {props.delivery}.
        </p>
      </div>

      {/* ── Contact ──────────────────────────────────────────────────── */}
      <fieldset className="sales-rule p-6 sm:p-7">
        <legend className="sr-only">Contact</legend>
        <h3 className="text-lg">Contact</h3>

        <div className="mt-5 space-y-4">
          <div>
            <label className="sales-label" htmlFor="email">
              Email
            </label>
            <input
              id="email"
              name="email"
              type="email"
              required
              autoComplete="email"
              placeholder="Where the report should arrive"
              className="sales-field"
            />
          </div>
          <div>
            <label className="sales-label" htmlFor="name">
              Full name
            </label>
            <input
              id="name"
              name="name"
              required
              autoComplete="name"
              placeholder="First and last name"
              className="sales-field"
            />
          </div>
          <div>
            <label className="sales-label" htmlFor="whatsapp">
              WhatsApp number <span className="font-normal text-[var(--ink-faint)]">(optional)</span>
            </label>
            <input
              id="whatsapp"
              name="whatsapp"
              inputMode="tel"
              autoComplete="tel"
              placeholder="So I can reach you if a detail is unclear"
              className="sales-field"
            />
          </div>
        </div>
      </fieldset>

      {/* ── Birth details ────────────────────────────────────────────── */}
      <fieldset className="sales-rule p-6 sm:p-7">
        <legend className="sr-only">Birth details</legend>
        <h3 className="text-lg">Birth details</h3>
        <p className="mt-2 text-sm text-[var(--ink-soft)]">
          The chart is computed from these exactly, so take a moment over them.
        </p>

        <div className="mt-5 space-y-4">
          <div>
            <label className="sales-label" htmlFor="birth_date">
              Date of birth
            </label>
            <input
              id="birth_date"
              name="birth_date"
              type="date"
              required
              className="sales-field"
            />
          </div>
          <div>
            <label className="sales-label" htmlFor="birth_time">
              Time of birth
            </label>
            <input id="birth_time" name="birth_time" type="time" required className="sales-field" />
            <p className="mt-1.5 text-xs text-[var(--ink-faint)]">
              As close as you have it. Four minutes of error moves the ascendant by one degree.
            </p>
          </div>
          <div>
            <label className="sales-label" htmlFor="time_source">
              Where the time comes from
            </label>
            <select id="time_source" name="time_source" required className="sales-field">
              <option value="">Select one</option>
              {TIME_SOURCES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="sales-label" htmlFor="birth_place">
              Place of birth
            </label>
            <input
              id="birth_place"
              name="birth_place"
              required
              placeholder="City, State, Country"
              className="sales-field"
              onBlur={(e) => resolvePlace(e.target.value)}
            />
            {lookingUp ? (
              <p className="mt-1.5 text-xs text-[var(--ink-faint)]">Looking that up…</p>
            ) : placeNote ? (
              <p className="mt-1.5 text-xs text-[var(--ink-soft)]">{placeNote}</p>
            ) : null}
          </div>
          <div>
            <label className="sales-label" htmlFor="focus">
              What do you most want this report to answer?
            </label>
            <textarea
              id="focus"
              name="focus"
              rows={3}
              placeholder="Optional, but it shapes what I spend the most pages on"
              className="sales-field resize-y"
            />
          </div>
        </div>
      </fieldset>

      {/* ── Payment ──────────────────────────────────────────────────────
          Temporary manual UPI collection. Replaced by hosted Razorpay
          checkout once the account is live; see docs/CHECKOUT.md. */}
      <fieldset className="sales-rule bg-[var(--wash)] p-6 sm:p-7">
        <legend className="sr-only">Payment</legend>
        <h3 className="text-lg">Payment</h3>
        <p className="mt-2 text-sm text-[var(--ink-soft)]">
          Pay {formatInr(props.priceInr)} by UPI, then attach the screenshot below. The amount is
          already filled in, you do not need to type it.
        </p>

        <div className="mt-5 rounded-lg border border-[var(--line-strong)] bg-white p-5">
          {props.qrSvg ? (
            <div
              className="mx-auto h-[190px] w-[190px] [&>svg]:h-full [&>svg]:w-full"
              /* Generated client side from the UPI intent URI, so the QR can
                 never disagree with the price on the page. */
              dangerouslySetInnerHTML={{ __html: props.qrSvg }}
            />
          ) : (
            <div className="mx-auto flex h-[190px] w-[190px] items-center justify-center text-xs text-[var(--ink-faint)]">
              Generating QR…
            </div>
          )}
          <p className="mt-4 text-center text-sm text-[var(--ink-soft)]">
            Scan with GPay, PhonePe, Paytm or any UPI app
          </p>

          <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
            <code className="rounded border border-[var(--line)] bg-[var(--wash)] px-2.5 py-1.5 text-sm">
              {props.upiVpa}
            </code>
            <button type="button" onClick={copyVpa} className="sales-btn-ghost">
              {copied ? "Copied" : "Copy UPI ID"}
            </button>
          </div>

          {/* On a phone this opens the UPI app directly with the amount set.
              On desktop it does nothing useful, hence sm:hidden. */}
          <a href={props.payUri} className="sales-btn mt-4 w-full sm:hidden">
            Open my UPI app
          </a>
        </div>

        <div className="mt-5">
          <label className="sales-label" htmlFor="screenshot">
            Payment screenshot
          </label>
          <input
            id="screenshot"
            name="screenshot_input"
            type="file"
            accept="image/*"
            required
            className="sales-field file:mr-3 file:rounded file:border-0 file:bg-[#111] file:px-3 file:py-1.5 file:text-sm file:font-medium file:text-white"
            onChange={(e) => onPickProof(e.target.files?.[0] ?? null)}
          />
          {proofPreview ? (
            <div className="mt-3 flex items-center gap-3">
              <img
                src={proofPreview}
                alt="Your payment screenshot"
                className="h-16 w-16 rounded border border-[var(--line-strong)] object-cover"
              />
              <span className="text-sm text-[var(--ink-soft)]">Attached</span>
            </div>
          ) : null}
        </div>

        <div className="mt-4">
          <label className="sales-label" htmlFor="upi_ref">
            UPI reference number{" "}
            <span className="font-normal text-[var(--ink-faint)]">(optional)</span>
          </label>
          <input
            id="upi_ref"
            name="upi_ref"
            inputMode="numeric"
            placeholder="The 12 digit number on your payment receipt"
            className="sales-field"
          />
        </div>
      </fieldset>

      {/* ── Summary ──────────────────────────────────────────────────── */}
      <div className="sales-rule p-6 sm:p-7">
        <h3 className="text-lg">Summary</h3>

        <div className="mt-5 flex items-center justify-between gap-4 text-sm">
          <span className="font-medium">{props.title}</span>
          <span>{formatInr(props.priceInr)}</span>
        </div>

        <div className="sales-rule mt-5 flex items-center justify-between gap-4 pt-5">
          <span className="text-lg font-bold tracking-tight">Paid by UPI</span>
          <span className="text-2xl font-extrabold tracking-tight">
            {formatInr(props.priceInr)}
          </span>
        </div>

        <p className="mt-5 rounded-lg border border-[var(--line)] bg-[var(--wash)] p-3.5 text-xs leading-relaxed text-[var(--ink-soft)]">
          Your order is confirmed once I check the payment against my account, usually within a few
          hours. Because each report is written by hand for you, it cannot be refunded after it is
          delivered. Change your mind before I start and you get a full refund. This report is
          written for reflection and is not medical, legal or financial advice.
        </p>

        <label className="mt-4 flex items-start gap-3 text-sm">
          <input
            type="checkbox"
            name="consent"
            required
            className="mt-0.5 h-4 w-4 shrink-0 accent-[#111]"
          />
          <span>I have read the above and I want the report.</span>
        </label>

        {error ? (
          <p role="alert" className="mt-4 text-sm text-[#c0392b]">
            {error}
          </p>
        ) : null}

        <button type="submit" disabled={sending} className="sales-btn mt-5 w-full">
          {sending ? "Sending your details…" : "Place order"}
        </button>

        <p className="mt-3 text-center text-xs text-[var(--ink-faint)]">
          Your details go straight to Nikita and are used only to write your report.
        </p>
      </div>
    </form>
  );
}
