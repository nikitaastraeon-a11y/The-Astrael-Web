# The sales pages

A standalone offer page that takes birth details and money, with no site
navigation on it, so it can be the only link in an Instagram bio.

Live at `/reading` (redirects to the current offer, `/reading/blueprint`).

## Why it lives in this app

Same domain, no second deployment. Every page in this app renders `<Navbar/>`
itself — `App.tsx` doesn't wrap routes in shared chrome — so `ReadingCheckout`
and `ReadingThankYou` simply don't render it, and that alone makes the page
invisible: it's not in the navbar, nothing links to it, only a direct URL
reaches it.

The sales pages also opt out of the app's warm paper/ink theme. They use the
`.sales` scope at the bottom of `src/index.css`: black on white, always light,
bold grotesque headings and Cormorant Garamond italic prose (the font is
already loaded for poster copy, so this ships nothing new to the bundle).
That scope can't leak into the rest of the app, and the app's tokens can't
leak into it. This is a second documented exception to the "no italics, no
serif" site-UI type rule (docs/TYPOGRAPHY.md) — posters were the first, for
the same reason: a sales page reads as a printed artifact, not app chrome.

## The current flow (temporary, manual UPI)

1. Instagram bio → `/reading`
2. Customer fills contact + birth details (place autocomplete reuses
   `astraeonApi.geocode`, the same one every chart page uses)
3. Customer pays by UPI. The QR is generated client side from the price in
   `src/data/offers.ts`, so the amount is pre-filled and the QR can never
   disagree with the page. On a phone, "Open my UPI app" uses the same
   `upi://` intent link.
4. Customer attaches the payment screenshot. It's shrunk in the browser first
   (edge function request bodies are capped well below phone screenshot
   sizes).
5. The browser calls the `submit-order` Supabase edge function, which:
   - uploads the screenshot to the private `order-screenshots` storage bucket
   - inserts a row into `public.orders` with `status: pending` — **this
     happens before any email**, so a Resend outage can never lose a paid
     order
   - emails you the order with the screenshot attached, and emails the
     customer a confirmation
6. `/reading/thank-you?ref=ASTR-XXXXXX`
7. You verify the payment against your bank (screenshot is in Storage, order
   is in the `orders` table), write the report, reply with the PDF. Run
   `/verify-chart` before you send it.

## Setup — this needs your action, it does not deploy itself

I can't run these from here: they touch your live Supabase project and I'm
not authenticated as you. Run them yourself (or tell me to, once you're
logged in via `supabase login`):

```bash
# 1. Link this repo to your Supabase project (already has a project_id
#    in supabase/config.toml, this just authenticates the CLI)
supabase login
supabase link --project-ref ytavfgscwwwvgbzrkwsg

# 2. Apply the orders table + storage bucket migration
supabase db push

# 3. Set the email secrets the edge function reads
supabase secrets set RESEND_API_KEY=re_xxxxxxxx
supabase secrets set ORDER_NOTIFY_EMAIL=nikita.astraeon@gmail.com
# Leave ORDER_FROM_EMAIL unset until you verify a sending domain in Resend —
# see the note below.

# 4. Deploy the function
supabase functions deploy submit-order
```

Get a Resend key at resend.com (free tier is plenty). Until `RESEND_API_KEY`
is set, the function fails on the email step but the order is **already
saved** to `orders` + Storage by that point — check the table by hand if
this happens before you've set the key.

`ORDER_FROM_EMAIL` defaults to `onboarding@resend.dev`, which can only
deliver to your own Resend account email. That's enough for the admin copy
but means customers get no confirmation until you verify a domain (e.g.
astraeon.com) in Resend and set `ORDER_FROM_EMAIL=Astraeon <orders@astraeon.com>`.

## Changing the offer

Price, anchor price, delivery window, bullets, body copy, and FAQ all live in
`src/data/offers.ts`. A second product is a second entry in `OFFERS` and gets
its own page at `/reading/<key>` with no other changes on the frontend.

The edge function keeps its own tiny copy of `{ title, priceInr, delivery }`
per offer (`OFFERS` near the top of `supabase/functions/submit-order/index.ts`)
so the price charged is never trusted from the browser. **Add new offers in
both places.**

## When Razorpay is live

Replace steps 3–5 above:

- `submit-order` writes the order as `pending` (as it does now), then creates
  a Razorpay order and returns its id instead of a QR.
- The browser opens Razorpay Checkout.
- A new `razorpay-webhook` edge function verifies the HMAC signature and
  flips the `orders` row to `paid`, then sends the emails.

Keep recording the order on the webhook, never on the browser redirect to the
thank-you page — someone who closes the tab right after paying must still
reach you.

Worth adding once volume justifies it: rate limiting on `submit-order` (it's
unauthenticated and sends mail + writes to storage).
