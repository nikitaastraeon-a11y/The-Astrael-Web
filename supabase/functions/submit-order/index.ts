import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

/* Manual-UPI order intake for the /reading checkout pages.

   The order is written to the `orders` table first (so a paid customer is
   never lost to an email hiccup), then emailed to Nikita with the payment
   screenshot attached so she can verify the payment and start writing.

   This is a deliberate stopgap: there is exactly one person fulfilling
   orders right now and payments are verified by eye against the bank
   account. When Razorpay goes live, this function keeps its `orders` row
   but gets replaced as the entry point by a signed webhook that flips
   status "pending" -> "paid"; see docs/CHECKOUT.md. */

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY");
const NOTIFY_TO = Deno.env.get("ORDER_NOTIFY_EMAIL") ?? "nikita.astraeon@gmail.com";
const FROM = Deno.env.get("ORDER_FROM_EMAIL") ?? "Astraeon <onboarding@resend.dev>";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

// Kept in sync with src/data/offers.ts by hand — Deno edge functions can't
// import from the Vite app's src/, and pulling price server-side (rather
// than trusting the browser) matters once real money verification exists.
const OFFERS: Record<string, { title: string; priceInr: number; delivery: string }> = {
  blueprint: { title: "THE BLUEPRINT", priceInr: 3999, delivery: "seven days" },
};

const MAX_SCREENSHOT_BYTES = 4_500_000;
const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/heic", "image/heif"];

function ref(): string {
  const alphabet = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
  let out = "";
  for (const n of crypto.getRandomValues(new Uint8Array(6))) out += alphabet[n % alphabet.length];
  return `ASTR-${out}`;
}

function str(v: unknown, max = 500): string {
  return typeof v === "string" ? v.trim().slice(0, max) : "";
}

function escapeHtml(s: string): string {
  return s.replace(
    /[&<>"']/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c] as string,
  );
}

function base64ToBytes(base64: string): Uint8Array {
  const bin = atob(base64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return bytes;
}

async function sendEmail(email: {
  to: string;
  subject: string;
  html: string;
  replyTo?: string;
  attachments?: { filename: string; content: string }[];
}): Promise<void> {
  if (!RESEND_API_KEY) throw new Error("RESEND_API_KEY is not set");

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${RESEND_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: FROM,
      to: [email.to],
      subject: email.subject,
      html: email.html,
      ...(email.replyTo ? { reply_to: email.replyTo } : {}),
      ...(email.attachments ? { attachments: email.attachments } : {}),
    }),
  });

  if (!res.ok) throw new Error(`Resend responded ${res.status}: ${await res.text()}`);
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  const jsonHeaders = { ...corsHeaders, "Content-Type": "application/json" };

  let body: { order?: Record<string, unknown>; screenshot?: Record<string, unknown> };
  try {
    body = await req.json();
  } catch {
    return new Response(JSON.stringify({ error: "Could not read the request." }), {
      status: 400,
      headers: jsonHeaders,
    });
  }

  const rawOrder = body.order ?? {};
  const screenshotInput = body.screenshot ?? {};

  const offerKey = str(rawOrder.offer, 60);
  const offer = OFFERS[offerKey];
  if (!offer) {
    return new Response(JSON.stringify({ error: "Unknown product." }), {
      status: 400,
      headers: jsonHeaders,
    });
  }

  const order = {
    ref: ref(),
    offer: offerKey,
    email: str(rawOrder.email, 200),
    name: str(rawOrder.name, 120),
    whatsapp: str(rawOrder.whatsapp, 40),
    birthDate: str(rawOrder.birth_date, 20),
    birthTime: str(rawOrder.birth_time, 20),
    timeSource: str(rawOrder.time_source, 80),
    birthPlace: str(rawOrder.birth_place, 200),
    placeResolved: str(rawOrder.place_resolved, 200),
    placeLat: typeof rawOrder.place_lat === "number" ? rawOrder.place_lat : null,
    placeLng: typeof rawOrder.place_lng === "number" ? rawOrder.place_lng : null,
    placeTz: str(rawOrder.place_tz, 60),
    focus: str(rawOrder.focus, 2000),
    upiRef: str(rawOrder.upi_ref, 60),
  };

  const required: [string, string][] = [
    ["email", order.email],
    ["name", order.name],
    ["date of birth", order.birthDate],
    ["time of birth", order.birthTime],
    ["place of birth", order.birthPlace],
  ];
  const missing = required.find(([, value]) => !value);
  if (missing) {
    return new Response(JSON.stringify({ error: `Please fill in your ${missing[0]}.` }), {
      status: 400,
      headers: jsonHeaders,
    });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(order.email)) {
    return new Response(JSON.stringify({ error: "That email address looks wrong." }), {
      status: 400,
      headers: jsonHeaders,
    });
  }
  if (rawOrder.consent !== true) {
    return new Response(JSON.stringify({ error: "Please tick the confirmation box." }), {
      status: 400,
      headers: jsonHeaders,
    });
  }

  const screenshotBase64 = str(screenshotInput.base64, 8_000_000);
  const screenshotType = str(screenshotInput.contentType, 60) || "image/jpeg";
  if (!screenshotBase64) {
    return new Response(JSON.stringify({ error: "Please attach your payment screenshot." }), {
      status: 400,
      headers: jsonHeaders,
    });
  }
  if (!ALLOWED_IMAGE_TYPES.includes(screenshotType)) {
    return new Response(JSON.stringify({ error: "Please attach an image, not a file." }), {
      status: 400,
      headers: jsonHeaders,
    });
  }
  const screenshotBytes = base64ToBytes(screenshotBase64);
  if (screenshotBytes.byteLength > MAX_SCREENSHOT_BYTES) {
    return new Response(JSON.stringify({ error: "That screenshot is too large." }), {
      status: 400,
      headers: jsonHeaders,
    });
  }

  // Upload the screenshot to Storage and persist the order row before ever
  // touching email — a paying customer must survive a Resend outage.
  const ext = screenshotType.split("/")[1] ?? "jpg";
  const storagePath = `${order.ref}/payment.${ext}`;
  const { error: uploadError } = await supabase.storage
    .from("order-screenshots")
    .upload(storagePath, screenshotBytes, { contentType: screenshotType, upsert: false });
  if (uploadError) {
    console.error("screenshot upload failed", order.ref, uploadError);
    return new Response(JSON.stringify({ error: "Could not save your screenshot. Please try again." }), {
      status: 502,
      headers: jsonHeaders,
    });
  }

  const { error: insertError } = await supabase.from("orders").insert({
    ref: order.ref,
    offer: order.offer,
    status: "pending",
    email: order.email,
    name: order.name,
    whatsapp: order.whatsapp || null,
    birth_date: order.birthDate,
    birth_time: order.birthTime,
    time_source: order.timeSource || null,
    birth_place: order.birthPlace,
    place_resolved: order.placeResolved || null,
    place_lat: order.placeLat,
    place_lng: order.placeLng,
    place_tz: order.placeTz || null,
    focus: order.focus || null,
    upi_ref: order.upiRef || null,
    price_inr: offer.priceInr,
    screenshot_path: storagePath,
  });
  if (insertError) {
    console.error("order insert failed", order.ref, insertError);
    return new Response(JSON.stringify({ error: "Could not save your order. Please try again." }), {
      status: 502,
      headers: jsonHeaders,
    });
  }

  const rows: [string, string][] = [
    ["Order", order.ref],
    ["Product", `${offer.title} · ₹${offer.priceInr.toLocaleString("en-IN")}`],
    ["Name", order.name],
    ["Email", order.email],
    ["WhatsApp", order.whatsapp || "not given"],
    ["Born", `${order.birthDate} at ${order.birthTime}`],
    ["Time source", order.timeSource || "not given"],
    ["Birth place", order.birthPlace],
    [
      "Resolved place",
      order.placeResolved
        ? `${order.placeResolved} (${order.placeLat}, ${order.placeLng}, ${order.placeTz})`
        : "not resolved, confirm by hand",
    ],
    ["UPI reference", order.upiRef || "not given"],
    ["Wants answered", order.focus || "nothing specific"],
  ];

  const adminHtml = `
    <div style="font-family:ui-sans-serif,system-ui,sans-serif;font-size:15px;color:#111">
      <h2 style="margin:0 0 4px">New order · ${escapeHtml(offer.title)}</h2>
      <p style="margin:0 0 18px;color:#666">Check the payment against your account, then write it.</p>
      <table cellpadding="6" style="border-collapse:collapse;font-size:14px">
        ${rows
          .map(
            ([k, v]) =>
              `<tr><td style="color:#666;vertical-align:top;white-space:nowrap">${escapeHtml(k)}</td>` +
              `<td style="font-weight:600">${escapeHtml(v).replace(/\n/g, "<br>")}</td></tr>`,
          )
          .join("")}
      </table>
      <p style="margin:18px 0 0;color:#666">Payment screenshot is attached.</p>
    </div>`;

  try {
    await sendEmail({
      to: NOTIFY_TO,
      subject: `[${order.ref}] ${offer.title} — ${order.name}`,
      html: adminHtml,
      replyTo: order.email,
      attachments: [{ filename: `${order.ref}-payment.${ext}`, content: screenshotBase64 }],
    });
  } catch (err) {
    // The order is already saved. Email failing here must not read as an
    // order failure to the customer, but it must be loud in the logs, since
    // it's currently the only thing that pages a human to fulfil an order.
    console.error("order notification failed", order.ref, err);
  }

  try {
    await sendEmail({
      to: order.email,
      subject: `Your ${offer.title} order is in (${order.ref})`,
      html: `
        <div style="font-family:ui-sans-serif,system-ui,sans-serif;font-size:15px;color:#111;line-height:1.6">
          <p>Hi ${escapeHtml(order.name.split(" ")[0])},</p>
          <p>I have your details and your payment screenshot. Your order reference is
             <strong>${order.ref}</strong>.</p>
          <p>I check payments by hand, usually within a few hours. Once it is confirmed I compute
             your chart and write the report. It reaches this inbox within ${escapeHtml(offer.delivery)}.</p>
          <p>If any birth detail was wrong, reply to this email and I will fix it before I start.</p>
          <p>Nikita<br><span style="color:#666">Astraeon</span></p>
        </div>`,
    });
  } catch (err) {
    console.error("customer confirmation failed", order.ref, err);
  }

  return new Response(JSON.stringify({ ref: order.ref }), { headers: jsonHeaders });
});
